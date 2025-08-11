// Core shared primitive types and enums (feature-based modular split)

/**
 * Lifecycle states for a Socket connection.
 */
export enum SocketState {
  DISCONNECTED = "disconnected",
  CONNECTING = "connecting",
  CONNECTED = "connected",
  DISCONNECTING = "disconnecting",
  ERROR = "error",
}

/**
 * Socket.IO packet type identifiers (v5 protocol).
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
 * Configuration for outbound payload compression using native CompressionStream.
 */
export interface CompressionOptions {
  /** Whether compression is enabled. */
  enabled: boolean;
  /** Compression format (modern browsers: gzip or deflate). */
  format: "gzip" | "deflate";
  /** Minimum payload size (in bytes) before attempting compression. */
  threshold: number; // bytes
}

/**
 * User configurable options controlling connection & reconnection behavior.
 */
export interface SocketOptions {
  /** Enable automatic reconnection attempts. */
  autoReconnect: boolean;
  /** Initial reconnection delay in milliseconds. */
  reconnectionDelay: number;
  /** Maximum number of reconnection attempts before giving up. */
  maxReconnectionAttempts: number;
  /** Connection / handshake timeout in milliseconds. */
  timeout: number;
  /** Compression related sub-options. */
  compression: CompressionOptions;
  /** Optional query parameters appended to the connection URL. */
  query?: Record<string, string>;
  /** Optional custom headers (may be ignored by browsers). */
  headers?: Record<string, string>;
  /** Namespace to connect to (single namespace focus for now). */
  namespace: string; // single namespace focus for now
}

/**
 * High-level Socket.IO packet wrapper (simplified for client use).
 */
export interface Packet {
  /** Packet type discriminator. */
  type: PacketType;
  /** Optional namespace (defaults to "/"). */
  namespace?: string;
  /** Event data or error payload (depending on type). */
  data?: unknown;
  /** Acknowledgment id (for EVENT / ACK variants). */
  id?: number;
}

/** Generic event map used when no custom typings are supplied. */
export type DefaultEventMap = Record<string, (...args: unknown[]) => unknown>;

/**
 * Framework reserved events automatically emitted by the client.
 */
export interface SocketReservedEvents {
  /** Fired after a successful connection. */
  connect: () => void;
  /** Fired when the socket disconnects. */
  disconnect: (reason: string, reconnect: boolean) => void;
  /** Fired on general error conditions. */
  error: (error: Error) => void;
  /** Fired before each reconnection attempt with the attempt count (1-based). */
  reconnect: (attempt: number) => void;
  /** Fired when reconnection ultimately fails after max attempts. */
  reconnect_failed: () => void;
}

/** Extracts the string literal event names from an events map. */
export type EventNames<T> = keyof T extends string ? keyof T : never;
/**
 * Infers the CustomEvent detail type from an event signature in the map.
 * - No params => CustomEvent<void>
 * - Single param => CustomEvent<Param>
 * - Multiple params => CustomEvent<Tuple>
 */
/** Parameter tuple for a specific event name from an events map. */
export type EventParams<T, K extends EventNames<T>> = T[K] extends
  (...args: infer P) => void ? P : never;
/**
 * Strongly typed CustomEvent listener derived from the event signature.
 * Empty parameter lists map to `CustomEvent<void>`; single parameter to that
 * type; multiple parameters become a tuple.
 */
export type TypedEventListener<T, K extends EventNames<T>> = T[K] extends // deno-lint-ignore no-explicit-any
(...args: infer P) => any ? P extends [] ? (event: CustomEvent<void>) => void
  : P extends [infer U] ? (event: CustomEvent<U>) => void
  : (event: CustomEvent<P>) => void
  : never;
/** Return type (resolved value) of emit() for a given event name. */
export type EmitEventReturnType<T, K extends EventNames<T>> = T[K] extends // deno-lint-ignore no-explicit-any
(...args: any[]) => infer R ? R extends void ? void : Awaited<R>
  : never;

/** Default option values applied when a field is omitted. */
export const DEFAULT_OPTIONS: SocketOptions = {
  autoReconnect: true,
  reconnectionDelay: 1000,
  maxReconnectionAttempts: 5,
  timeout: 10000,
  compression: { enabled: true, format: "gzip", threshold: 1024 },
  namespace: "/",
} as const;
