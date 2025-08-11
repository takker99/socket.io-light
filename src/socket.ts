/**
 * High-level Socket abstraction over a provided {@link WebSocket} instance.
 *
 * This declaration intentionally omits the runtime logic (implemented in a
 * later phase) while supplying full type-safety for emitted and listened
 * events. Consumers interact via standard `EventTarget` methods instead of
 * legacy `on`/`off` helpers.
 *
 * Generic parameters:
 * @typeParam ListenEvents - Map of event names to listener argument tuples for incoming (received) events.
 * @typeParam EmitEvents   - Map of event names to emit argument & acknowledgment return types. Defaults to `ListenEvents`.
 */

import type {
  DefaultEventMap,
  EmitEventReturnType,
  EventNames,
  EventParams,
  Packet,
  SocketOptions,
  SocketState,
} from "./types.ts";
import {
  DEFAULT_OPTIONS,
  PacketType,
  SocketState as StateEnum,
} from "./types.ts";
import { decodePacket, encodePacket } from "./parser.ts";
import { validatePacket } from "./protocol.ts";
import { ConnectionError, ProtocolError } from "./errors.ts";

/**
 * Typed Socket facade over an underlying {@link WebSocket}.
 *
 * Provides strongly typed event emission/listening using generic event maps
 * while keeping a familiar EventTarget-based API. Runtime logic is supplied
 * in a later implementation phase; for now this serves as the public surface
 * (types + documentation) consumed by dependents.
 *
 * Not directly instantiated by users; use {@link createSocket} or
 * {@link connect} helpers which perform option merging and lifecycle setup.
 *
 * @typeParam ListenEvents Map of inbound (received) event names to listener argument tuple types.
 * @typeParam EmitEvents Map of outbound (emitted) event names to argument tuple + acknowledgement return types.
 */
export class Socket<
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
> extends EventTarget {
  /** Underlying native WebSocket (injected for testability). */
  #ws: WebSocket;
  /** Current lifecycle state. */
  #state: SocketState = StateEnum.DISCONNECTED;
  /** Frozen effective option set (merged with defaults). */
  #options: Readonly<SocketOptions>;
  /** Next acknowledgement id to assign for an outbound EVENT expecting ACK. */
  #nextAckId = 1;
  /** Pending acknowledgement resolvers keyed by ack id. */
  #pendingAcks = new Map<number, (value: unknown) => void>();
  /** Number of reconnection attempts already performed. */
  #reconnectAttempts = 0;
  /** Tracks whether the close was user initiated to suppress auto reconnect. */
  #manualClose = false;
  /** Server-assigned socket id once known (handshake placeholder). */
  id: string | null = null;

  /**
   * Construct a new typed Socket facade. Prefer using {@link createSocket} or
   * {@link connect} which perform option merging and (in future) handshake.
   *
   * @param webSocket Injected (or newly created) native WebSocket instance.
   * @param options Partial user provided options merged with defaults.
   */
  constructor(webSocket: WebSocket, options?: Partial<SocketOptions>) {
    super();
    this.#ws = webSocket;
    this.#options = Object.freeze({ ...DEFAULT_OPTIONS, ...options });
    this.#attach();
  }

  /** Effective read‑only socket options. */
  get options(): Readonly<SocketOptions> {
    return this.#options;
  }
  /** Current lifecycle state (mirrors internal state machine). */
  get state(): SocketState {
    return this.#state;
  }
  /** Convenience flag: true iff state is CONNECTED. */
  get connected(): boolean {
    return this.#state === StateEnum.CONNECTED;
  }

  #setState(s: SocketState) {
    this.#state = s;
  }

  #attach() {
    this.#ws.addEventListener("open", () => {
      this.#setState(StateEnum.CONNECTED);
      this.dispatchEvent(new CustomEvent("connect"));
      this.#reconnectAttempts = 0; // reset on success
    });
    this.#ws.addEventListener("message", (ev) => {
      try {
        const raw = typeof ev.data === "string" ? ev.data : ev.data;
        const packet: Packet = decodePacket(raw);
        const validation = validatePacket(packet);
        if (!validation.valid) {
          throw new ProtocolError("Invalid packet", packet);
        }
        if (packet.type === PacketType.ACK && typeof packet.id === "number") {
          const resolver = this.#pendingAcks.get(packet.id);
          if (resolver) {
            this.#pendingAcks.delete(packet.id);
            resolver(packet.data);
          }
        } else if (
          packet.type === PacketType.EVENT && typeof packet.data === "object" &&
          packet.data
        ) {
          // Expect format {event: string, args: []}
          // deno-lint-ignore no-explicit-any
          const d: any = packet.data;
          if (typeof d.event === "string") {
            const detail = Array.isArray(d.args)
              ? d.args.length === 0
                ? undefined
                : d.args.length === 1
                ? d.args[0]
                : d.args
              : undefined;
            this.dispatchEvent(new CustomEvent(d.event, { detail }));
          }
        }
      } catch (e) {
        this.dispatchEvent(new CustomEvent("error", { detail: e }));
      }
    });
    this.#ws.addEventListener("close", () => {
      const prev = this.#state;
      this.#setState(StateEnum.DISCONNECTED);
      this.dispatchEvent(
        new CustomEvent("disconnect", {
          detail: ["close", !this.#manualClose] as unknown as never,
        }),
      );
      if (
        !this.#manualClose && this.#options.autoReconnect &&
        prev !== StateEnum.DISCONNECTING
      ) {
        this.#scheduleReconnect();
      }
    });
    this.#ws.addEventListener("error", (ev) => {
      this.dispatchEvent(new CustomEvent("error", { detail: ev }));
    });
  }

  /**
   * Establish the connection (idempotent). Resolves once the underlying
   * WebSocket is open. If already connecting, returns a Promise that
   * resolves on the existing in‑flight attempt instead of starting a new one.
   */
  async connect(): Promise<void> {
    if (this.#state === StateEnum.CONNECTED) return;
    if (this.#state === StateEnum.CONNECTING) {
      return new Promise((res) => {
        const onConnect = () => {
          this.removeEventListener("connect", onConnect as EventListener);
          res();
        };
        this.addEventListener("connect", onConnect as EventListener, {
          once: true,
        });
      });
    }
    this.#setState(StateEnum.CONNECTING);
    // If underlying WS already open (injected mock), treat as connected.
    if (this.#ws.readyState === WebSocket.OPEN) {
      this.#setState(StateEnum.CONNECTED);
      this.dispatchEvent(new CustomEvent("connect"));
      return;
    }
    return await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new ConnectionError("Connection timeout"));
      }, this.#options.timeout);
      const handleError = (e: Event) => {
        clearTimeout(timeout);
        reject(new ConnectionError("Error during connect", e));
      };
      const handleOpen = () => {
        clearTimeout(timeout);
        resolve();
      };
      this.#ws.addEventListener("error", handleError, { once: true });
      this.#ws.addEventListener("open", handleOpen, { once: true });
    });
  }

  /**
   * Gracefully close the connection. Future versions may transmit an
   * application level disconnect packet. Resolves after underlying close.
   */
  async disconnect(_reason?: string): Promise<void> {
    this.#manualClose = true;
    if (this.#state === StateEnum.DISCONNECTED) return;
    this.#setState(StateEnum.DISCONNECTING);
    return await new Promise((resolve) => {
      this.#ws.addEventListener("close", () => resolve(), { once: true });
      try {
        this.#ws.close();
      } catch {
        resolve();
      }
    });
  }

  /**
   * Emit an application event with arguments. Returns a Promise that
   * resolves with the acknowledgement payload if the server replies; future
   * enhancement will add ack timeouts.
   */
  emit<K extends EventNames<EmitEvents>>(
    event: K,
    ...args: EventParams<EmitEvents, K>
  ): Promise<EmitEventReturnType<EmitEvents, K>> {
    const id = this.#nextAckId++;
    const ackPromise = new Promise<unknown>((resolve) => {
      this.#pendingAcks.set(id, resolve);
    });
    const packet: Packet = {
      type: PacketType.EVENT,
      id,
      data: { event, args },
    } as Packet;
    this.#ws.send(encodePacket(packet) as string);
    return ackPromise as Promise<EmitEventReturnType<EmitEvents, K>>;
  }

  /** Low-level raw send helper (bypasses packet framing). */
  send(data: unknown): void {
    if (typeof data === "string" || data instanceof Uint8Array) {
      this.#ws.send(data);
    } else {
      this.#ws.send(JSON.stringify(data));
    }
  }

  /**
   * Schedule another reconnection attempt using a simple linear backoff.
   * (Internal) — future enhancement: configurable exponential w/ jitter.
   */
  #scheduleReconnect() {
    if (this.#reconnectAttempts >= this.#options.maxReconnectionAttempts) {
      this.dispatchEvent(new CustomEvent("reconnect_failed"));
      return;
    }
    this.#reconnectAttempts++;
    const attempt = this.#reconnectAttempts;
    this.dispatchEvent(new CustomEvent("reconnect", { detail: attempt }));
    const delay = this.#options.reconnectionDelay * attempt; // simple linear backoff
    setTimeout(() => {
      try {
        if (
          this.#ws.readyState === WebSocket.CLOSED ||
          this.#ws.readyState === WebSocket.CLOSING
        ) {
          // Cannot recreate native instance generically here; rely on injected ws supporting manual open events (mock scenario).
          // Real implementation would create a new WebSocket.
        }
        // If mock, test will trigger _open() externally.
        this.#setState(StateEnum.CONNECTING);
      } catch (_e) {
        this.#scheduleReconnect();
      }
    }, delay);
  }
}

/**
 * Create a `Socket` from an already constructed native `WebSocket` instance.
 *
 * Prefers explicit WebSocket construction by the user to enable custom
 * configuration (e.g. subprotocols) and dependency injection for tests.
 *
 * @param webSocket - A connected or new `WebSocket` instance.
 * @param options - Partial socket options merged with defaults.
 */
export const createSocket = <
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
  W extends WebSocket = WebSocket,
>(
  webSocket: W,
  options?: Partial<SocketOptions>,
): Socket<ListenEvents, EmitEvents> => {
  return new Socket<ListenEvents, EmitEvents>(webSocket, options);
};

/**
 * Convenience helper that instantiates a `WebSocket` internally before
 * delegating to {@link createSocket}. Provided for parity with the familiar
 * `io(url, opts)` style while still returning the modern `Socket` instance.
 *
 * @param url - WebSocket URL (ws / wss scheme).
 * @param options - Partial socket options merged with defaults.
 */
export const connect = <
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
>(
  url: string,
  options?: Partial<SocketOptions>,
): Socket<ListenEvents, EmitEvents> => {
  const ws = new WebSocket(url);
  return createSocket<ListenEvents, EmitEvents>(ws, options);
};
