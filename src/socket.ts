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

import { DEFAULT_OPTIONS } from "./types.ts";
import type {
  DefaultEventMap,
  EmitEventReturnType,
  EventNames,
  EventParams,
  SocketOptions,
  SocketReservedEvents,
  SocketState,
  TypedEventListener,
} from "./types.ts";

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
export declare class Socket<
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
> extends EventTarget {
  /**
   * Construct a new Socket. Users should call {@link createSocket} or
   * {@link connect} instead of using this constructor directly.
   *
   * @param webSocket Underlying WebSocket transport.
   * @param options User provided options merged with defaults.
   */
  constructor(webSocket: WebSocket, options?: Partial<SocketOptions>);
  /** Current lifecycle state of the socket */
  readonly state: SocketState;
  /** Server-assigned socket id (after successful connection) */
  readonly id: string | null;
  /** Convenience boolean: true when `state === \"open\"` */
  readonly connected: boolean;
  /** Frozen effective options after merge with defaults */
  readonly options: Readonly<SocketOptions>;
  /** Establish the connection (idempotent if already connecting/connected). */
  connect(): Promise<void>;
  /** Gracefully close the connection providing an optional human-friendly reason. */
  disconnect(reason?: string): Promise<void>;
  /**
   * Emit a typed event with arguments returning a Promise for the
   * acknowledgment payload (if the server sends one) or `void` otherwise.
   *
   * @typeParam K - Event key taken from `EmitEvents` map.
   * @param event - Event name to send.
   * @param args - Event arguments matching the mapped tuple type.
   */
  emit<K extends EventNames<EmitEvents>>(
    event: K,
    ...args: EventParams<EmitEvents, K>
  ): Promise<EmitEventReturnType<EmitEvents, K>>;
  /** Low-level raw data send (rarely needed by typical consumers). */
  send(data: unknown): void;
  /**
   * Add a strongly-typed event listener.
   * Mirrors `EventTarget.addEventListener` but with generics for event maps.
   */
  addEventListener<K extends EventNames<ListenEvents & SocketReservedEvents>>(
    event: K,
    listener: TypedEventListener<ListenEvents & SocketReservedEvents, K>,
    options?: boolean | AddEventListenerOptions,
  ): void;
  /** Fallback overload for untyped / dynamic event names. */
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ): void;
  /** Remove a previously registered strongly-typed listener. */
  removeEventListener<
    K extends EventNames<ListenEvents & SocketReservedEvents>,
  >(
    event: K,
    listener: TypedEventListener<ListenEvents & SocketReservedEvents, K>,
    options?: boolean | EventListenerOptions,
  ): void;
  /** Overload for removing untyped listeners. */
  removeEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions,
  ): void;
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
export const createSocket: <
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
  W extends WebSocket = WebSocket,
>(
  webSocket: W,
  options?: Partial<SocketOptions>,
) => Socket<ListenEvents, EmitEvents> =
  // runtime stub – actual implementation pending Phase2
  ((_webSocket: WebSocket, _options?: Partial<SocketOptions>) => {
    throw new Error("Not implemented: createSocket runtime");
  }) as unknown as <
    ListenEvents = DefaultEventMap,
    EmitEvents = ListenEvents,
    W extends WebSocket = WebSocket,
  >(
    webSocket: W,
    options?: Partial<SocketOptions>,
  ) => Socket<ListenEvents, EmitEvents>;

/**
 * Convenience helper that instantiates a `WebSocket` internally before
 * delegating to {@link createSocket}. Provided for parity with the familiar
 * `io(url, opts)` style while still returning the modern `Socket` instance.
 *
 * @param url - WebSocket URL (ws / wss scheme).
 * @param options - Partial socket options merged with defaults.
 */
export const connect: <
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
>(
  url: string,
  options?: Partial<SocketOptions>,
) => Socket<ListenEvents, EmitEvents> =
  ((_url: string, _options?: Partial<SocketOptions>) => {
    throw new Error("Not implemented: connect runtime");
  }) as unknown as <
    ListenEvents = DefaultEventMap,
    EmitEvents = ListenEvents,
  >(
    url: string,
    options?: Partial<SocketOptions>,
  ) => Socket<ListenEvents, EmitEvents>;

/** Exported default option values (frozen). */
export { DEFAULT_OPTIONS };
