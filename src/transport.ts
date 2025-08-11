import type { Packet, SocketOptions } from "./types.ts";
import type { SocketState } from "./types.ts";

/**
 * Configuration for constructing a WebSocket transport layer.
 */
export interface WebSocketTransportConfig {
  /** User-provided native WebSocket instance */
  webSocket: WebSocket;
  /** Connection timeout in milliseconds */
  timeout: number;
  /** Optional custom headers (note: browsers may ignore most headers) */
  headers?: Record<string, string>;
}

/**
 * Event map emitted by a transport instance.
 */
export interface WebSocketTransportEventMap {
  /** Fired once the underlying connection is established */
  open: CustomEvent<void>;
  /** Fired when the connection closes */
  close: CustomEvent<{ code: number; reason: string }>;
  /** Fired on transport-level error */
  error: CustomEvent<Error>;
  /** Fired for each raw incoming WebSocket message */
  message: CustomEvent<string | Uint8Array>;
}

/**
 * Abstract transport declaration. Implementation will wrap native `WebSocket`.
 * Only WebSocket is supported (no HTTP long-poll fallbacks) to stay minimal.
 */
export declare class Transport extends EventTarget {
  /** Transport name (e.g. "websocket") */
  readonly name: string;
  /** Current lifecycle state */
  readonly state: SocketState;
  /** Whether this transport supports sending binary payloads */
  readonly supportsBinary: boolean;
  /** Open the connection */
  open(url: string, options: SocketOptions): Promise<void>;
  /** Close the connection */
  close(reason?: string): Promise<void>;
  /** Send an encoded higher-level packet */
  send(packet: Packet): void;
}
