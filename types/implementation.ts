/**
 * Implementation-specific type definitions for Socket.IO Light Client
 *
 * These types define the concrete classes and their implementations.
 */

import type { Packet, SocketOptions } from "./index.ts";

/**
 * WebSocket transport implementation (UPDATED for instance injection)
 */
export interface WebSocketTransportConfig {
  /** WebSocket instance (injected) */
  webSocket: WebSocket;
  /** Connection timeout in milliseconds */
  timeout: number;
  /** Custom headers for WebSocket connection */
  headers?: Record<string, string>;
}

/**
 * WebSocket transport events
 */
export interface WebSocketTransportEventMap {
  "open": CustomEvent<void>;
  "close": CustomEvent<{ code: number; reason: string }>;
  "error": CustomEvent<Error>;
  "message": CustomEvent<string | Uint8Array>;
}

/**
 * Reconnection manager configuration
 */
export interface ReconnectionConfig {
  /** Enable automatic reconnection */
  enabled: boolean;
  /** Initial delay in milliseconds */
  delay: number;
  /** Maximum delay in milliseconds */
  maxDelay: number;
  /** Delay multiplier for exponential backoff */
  factor: number;
  /** Maximum number of attempts */
  maxAttempts: number;
  /** Random jitter factor (0-1) */
  jitter: number;
}

/**
 * Socket implementation class structure (REMOVED - integrated into Socket class)
 */
// export declare class SocketImplementation {
//   /** Internal state management (implement as #state) */
//   readonly _state: SocketState;
//   /** Transport instance (implement as #transport) */
//   readonly _transport: Transport;
//   /** Parser instance (implement as #parser) */
//   readonly _parser: Parser;
//   /** Compressor instance (implement as #compressor) */
//   readonly _compressor: Compressor;
//   /** Reconnection manager (implement as #reconnectionManager) */
//   readonly _reconnectionManager: ReconnectionManager;
//   /** Pending acknowledgments (implement as #pendingAcks) */
//   readonly _pendingAcks: Map<number, AckCallback>;
//   /** Next packet ID (implement as #nextPacketId) */
//   _nextPacketId: number;
//   /** Connection timeout handle (implement as #connectionTimeout) */
//   _connectionTimeout?: number;
//
//   _handlePacket(packet: Packet): void;
//   _sendPacket(packet: Packet, ack?: AckCallback): void;
//   _bindTransportEvents(): void;
//   _cleanup(): void;
// }

/**
 * Reconnection manager class
 */
export declare class ReconnectionManager {
  /** Current attempt number */
  readonly currentAttempt: number;
  /** Whether reconnection is in progress */
  readonly isReconnecting: boolean;
  /** Configuration */
  readonly config: ReconnectionConfig;

  /**
   * Start reconnection process
   */
  start(): void;

  /**
   * Stop reconnection process
   */
  stop(): void;

  /**
   * Reset attempt counter
   */
  reset(): void;

  /**
   * Calculate next delay
   */
  getNextDelay(): number;
}

/**
 * Compression stream utility types
 */
export interface CompressionStreamOptions {
  /** Compression format */
  format: "gzip" | "deflate";
  /** Compression level (if supported) */
  level?: number;
}

/**
 * Parser implementation types
 */
export interface PacketParseResult {
  /** Parsed packet */
  packet: Packet;
  /** Remaining unparsed data */
  remaining?: string | Uint8Array;
}

/**
 * URL builder utility functions
 */
export declare const buildUrl: (
  baseUrl: string,
  options: SocketOptions,
) => string;
export declare const addQueryParams: (
  url: string,
  params: Record<string, string>,
) => string;

/**
 * Event dispatcher utility functions - REMOVED
 * EventTarget classes can use this.dispatchEvent() directly
 */
// export declare const dispatchEvent: <T>(target: EventTarget, type: string, detail?: T) => void;
export declare const createCustomEvent: <T>(
  type: string,
  detail?: T,
) => CustomEvent<T>;

/**
 * Binary data utility functions
 * Note: concatBytes removed - use @std/bytes/concat from Deno standard library
 */
export declare const isBinary: (
  data: unknown,
) => data is Uint8Array | ArrayBuffer;
export declare const stringToBytes: (str: string) => Uint8Array;
export declare const bytesToString: (bytes: Uint8Array) => string;

/**
 * Timer utility functions
 */
export declare const createTimeout: (
  callback: () => void,
  delay: number,
) => { clear(): void };
export declare const createInterval: (
  callback: () => void,
  interval: number,
) => { clear(): void };
export declare const addJitter: (delay: number, jitter: number) => number;
