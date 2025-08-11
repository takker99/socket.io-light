/**
 * Core type definitions for Socket.IO Light Client
 *
 * This file defines the main interfaces and types used throughout the library.
 * The design focuses on Web APIs and modern browser capabilities.
 */

// WebSocketLike interface removed - using native WebSocket directly

/**
 * Socket connection states
 */
export enum SocketState {
  DISCONNECTED = "disconnected",
  CONNECTING = "connecting",
  CONNECTED = "connected",
  DISCONNECTING = "disconnecting",
  ERROR = "error",
}

/**
 * Socket.IO packet types
 */
export enum PacketType {
  CONNECT = 0,
  DISCONNECT = 1,
  EVENT = 2,
  ACK = 3,
  CONNECT_ERROR = 4,
  BINARY_EVENT = 5,
  BINARY_ACK = 6,
}

/**
 * Compression options using native Web APIs
 */
export interface CompressionOptions {
  /** Enable compression for outgoing messages */
  enabled: boolean;
  /** Compression format - only 'gzip' and 'deflate' supported via native APIs */
  format: "gzip" | "deflate";
  /** Minimum message size to trigger compression (bytes) */
  threshold: number;
}

/**
 * Socket connection options
 */
export interface SocketOptions {
  /** Enable automatic reconnection */
  autoReconnect: boolean;
  /** Reconnection delay in milliseconds */
  reconnectionDelay: number;
  /** Maximum reconnection attempts */
  maxReconnectionAttempts: number;
  /** Connection timeout in milliseconds */
  timeout: number;
  /** Compression settings */
  compression: CompressionOptions;
  /** Additional query parameters */
  query?: Record<string, string>;
  /** Custom headers for connection */
  headers?: Record<string, string>;
  /** Socket.IO namespace */
  namespace: string;
}

/**
 * Socket.IO packet structure
 */
export interface Packet {
  type: PacketType;
  namespace?: string;
  data?: unknown;
  id?: number;
}

/**
 * Default event map for Socket.IO Light Client
 */
export type DefaultEventMap = Record<string, (...args: unknown[]) => unknown>;

/**
 * Reserved events that cannot be emitted by users
 */
export interface SocketReservedEvents {
  /** Connection established */
  connect: () => void;
  /** Connection lost */
  disconnect: (reason: string, reconnect: boolean) => void;
  /** Connection error */
  error: (error: Error) => void;
  /** Reconnection attempt */
  reconnect: (attempt: number) => void;
  /** Reconnection failed */
  reconnect_failed: () => void;
}

/**
 * Extract event names from event map
 */
export type EventNames<T> = keyof T extends string ? keyof T : never;

/**
 * Extract parameters for specific event
 */
export type EventParams<T, K extends EventNames<T>> = T[K] extends
  (...args: infer P) => void ? P : never;

/**
 * Type-safe event listener
 * Converts function parameters to CustomEvent detail type
 */
export type TypedEventListener<T, K extends EventNames<T>> = T[K] extends // deno-lint-ignore no-explicit-any
(...args: infer P) => any ? P extends [] ? (event: CustomEvent<void>) => void
  : P extends [infer U] ? (event: CustomEvent<U>) => void
  : (event: CustomEvent<P>) => void
  : never;

/**
 * Extract return type from emit event functions
 */
export type EmitEventReturnType<T, K extends EventNames<T>> =
  // deno-lint-ignore no-explicit-any
  T[K] extends (...args: any[]) => infer R ? R extends void ? void
    : Awaited<R>
    : never;

/**
 * Main Socket class extending EventTarget for native event handling with type safety
 */
export declare class Socket<
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
> extends EventTarget {
  /** Current connection state */
  readonly state: SocketState;
  /** Socket ID assigned by server */
  readonly id: string | null;
  /** Whether socket is currently connected */
  readonly connected: boolean;
  /** Current connection options */
  readonly options: Readonly<SocketOptions>;

  /**
   * Connect to the server
   */
  connect(): Promise<void>;

  /**
   * Disconnect from the server
   * @param reason - Reason for disconnection
   */
  disconnect(reason?: string): Promise<void>;

  /**
   * Emit an event to the server (type-safe)
   * @param event - Event name
   * @param args - Event arguments
   * @returns Promise that resolves with acknowledgment data (if any)
   */
  emit<K extends EventNames<EmitEvents>>(
    event: K,
    ...args: EventParams<EmitEvents, K>
  ): Promise<EmitEventReturnType<EmitEvents, K>>;

  /**
   * Send raw data to server (for compatibility)
   * @param data - Data to send
   */
  send(data: unknown): void;

  /**
   * Type-safe event listener registration (overloaded for type safety)
   */
  addEventListener<K extends EventNames<ListenEvents & SocketReservedEvents>>(
    event: K,
    listener: TypedEventListener<ListenEvents & SocketReservedEvents, K>,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ): void;

  /**
   * Type-safe event listener removal (overloaded for type safety)
   */
  removeEventListener<
    K extends EventNames<ListenEvents & SocketReservedEvents>,
  >(
    event: K,
    listener: TypedEventListener<ListenEvents & SocketReservedEvents, K>,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions,
  ): void;
}

/**
 * Transport class for WebSocket communication
 */
export declare class Transport extends EventTarget {
  /** Transport name */
  readonly name: string;
  /** Connection state */
  readonly state: SocketState;
  /** Whether transport supports binary data */
  readonly supportsBinary: boolean;

  /**
   * Open transport connection
   * @param url - Connection URL
   * @param options - Connection options
   */
  open(url: string, options: SocketOptions): Promise<void>;

  /**
   * Close transport connection
   * @param reason - Reason for closing
   */
  close(reason?: string): Promise<void>;

  /**
   * Send packet through transport
   * @param packet - Packet to send
   */
  send(packet: Packet): void;
}

/**
 * Compression utility functions using native Web APIs
 */
export declare const compress: (
  data: Uint8Array,
  format: "gzip" | "deflate",
) => Promise<Uint8Array>;
export declare const decompress: (
  data: Uint8Array,
  format: "gzip" | "deflate",
) => Promise<Uint8Array>;

/**
 * Parser functions for Socket.IO protocol
 */
export declare const encodePacket: (packet: Packet) => string | Uint8Array;
export declare const decodePacket: (data: string | Uint8Array) => Packet;

/**
 * Factory function to create a new socket instance with WebSocket injection
 *
 * @example
 * // Using native WebSocket with type safety
 * interface ClientToServerEvents {
 *   hello: (name: string) => void;
 *   message: (text: string) => void;
 * }
 *
 * interface ServerToClientEvents {
 *   welcome: (message: string) => void;
 *   notification: (data: { type: string; content: string }) => void;
 * }
 *
 * const socket = createSocket<ServerToClientEvents, ClientToServerEvents>(
 *   new WebSocket('ws://localhost:3000')
 * );
 *
 * // Type-safe event listeners
 * socket.on('welcome', (event) => {
 *   // event.detail is strongly typed as string
 *   console.log(event.detail);
 * });
 *
 * // Type-safe event emission
 * await socket.emit('hello', 'world'); // Arguments are type-checked
 */
export declare const createSocket: <
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
  W extends WebSocket = WebSocket,
>(
  webSocket: W,
  options?: Partial<SocketOptions>,
) => Socket<ListenEvents, EmitEvents>;

/**
 * Convenience function for creating socket with URL (uses native WebSocket)
 *
 * @example
 * const socket = connect<ServerToClientEvents, ClientToServerEvents>(
 *   'ws://localhost:3000',
 *   { namespace: '/chat' }
 * );
 */
export declare const connect: <
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
>(
  url: string,
  options?: Partial<SocketOptions>,
) => Socket<ListenEvents, EmitEvents>;

/**
 * Default socket options
 */
export const DEFAULT_OPTIONS: SocketOptions = {
  autoReconnect: true,
  reconnectionDelay: 1000,
  maxReconnectionAttempts: 5,
  timeout: 10000,
  compression: {
    enabled: true,
    format: "gzip",
    threshold: 1024,
  },
  namespace: "/",
} as const;

/**
 * Error types for better error handling
 */
export class SocketError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "SocketError";
  }
}

export class ConnectionError extends SocketError {
  constructor(message: string, details?: unknown) {
    super(message, "CONNECTION_ERROR", details);
    this.name = "ConnectionError";
  }
}

export class TimeoutError extends SocketError {
  constructor(message: string, details?: unknown) {
    super(message, "TIMEOUT_ERROR", details);
    this.name = "TimeoutError";
  }
}

export class ProtocolError extends SocketError {
  constructor(message: string, details?: unknown) {
    super(message, "PROTOCOL_ERROR", details);
    this.name = "ProtocolError";
  }
}
