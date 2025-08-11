/**
 * Socket.IO protocol specific type definitions
 *
 * These types define the Socket.IO protocol implementation details.
 */

import type { PacketType } from "./index.ts";

/**
 * Socket.IO protocol constants
 */
export const PROTOCOL_VERSION = 5;

/**
 * Engine.IO protocol constants (for WebSocket subprotocol)
 */
export const ENGINE_IO_VERSION = 4;

/**
 * Socket.IO handshake data
 */
export interface HandshakeData {
  /** Server-assigned socket ID */
  sid: string;
  /** Server upgrades available */
  upgrades: string[];
  /** Ping interval in milliseconds */
  pingInterval: number;
  /** Ping timeout in milliseconds */
  pingTimeout: number;
  /** Maximum payload size */
  maxPayload: number;
}

/**
 * Engine.IO packet types (underlying transport layer)
 */
export enum EnginePacketType {
  OPEN = "0",
  CLOSE = "1",
  PING = "2",
  PONG = "3",
  MESSAGE = "4",
  UPGRADE = "5",
  NOOP = "6",
}

/**
 * Raw Engine.IO packet
 */
export interface EnginePacket {
  type: EnginePacketType;
  data?: string | Uint8Array;
}

/**
 * Socket.IO packet with namespace support
 */
export interface NamespacedPacket {
  type: PacketType;
  namespace: string;
  data?: unknown;
  id?: number;
}

/**
 * Binary attachment for Socket.IO packets
 */
export interface BinaryAttachment {
  /** Attachment index */
  num: number;
  /** Binary data */
  data: Uint8Array;
}

/**
 * Socket.IO event with acknowledgment
 */
export interface EventWithAck {
  /** Event name */
  event: string;
  /** Event data */
  data: unknown[];
  /** Acknowledgment ID */
  id?: number;
}

/**
 * Protocol parser configuration
 */
export interface ProtocolParserConfig {
  /** Enable binary support */
  binary: boolean;
  /** Enable compression */
  compression: boolean;
  /** Maximum packet size */
  maxPacketSize: number;
}

/**
 * Packet encoding result
 */
export interface PacketEncodeResult {
  /** Encoded packet data */
  data: string | Uint8Array;
  /** Binary attachments (if any) */
  attachments?: Uint8Array[];
}

/**
 * Packet decoding context
 */
export interface PacketDecodeContext {
  /** Current binary attachments */
  attachments: Map<number, Uint8Array>;
  /** Expected number of attachments */
  expectedAttachments?: number;
}

/**
 * Protocol error types
 */
export enum ProtocolErrorType {
  INVALID_PACKET = "INVALID_PACKET",
  UNSUPPORTED_VERSION = "UNSUPPORTED_VERSION",
  MALFORMED_DATA = "MALFORMED_DATA",
  BINARY_MISMATCH = "BINARY_MISMATCH",
  PACKET_TOO_LARGE = "PACKET_TOO_LARGE",
}

/**
 * Protocol validation result
 */
export interface ProtocolValidationResult {
  /** Whether packet is valid */
  valid: boolean;
  /** Error type if invalid */
  errorType?: ProtocolErrorType;
  /** Error message */
  message?: string;
}

/**
 * Ping/Pong mechanism configuration
 */
export interface PingPongConfig {
  /** Ping interval in milliseconds */
  interval: number;
  /** Ping timeout in milliseconds */
  timeout: number;
  /** Enable ping/pong */
  enabled: boolean;
}

/**
 * Connection establishment flow
 */
export interface ConnectionFlow {
  /** Initial handshake completed */
  handshakeComplete: boolean;
  /** Socket.IO connection established */
  socketConnected: boolean;
  /** Namespace joined */
  namespaceJoined: boolean;
}

/**
 * Protocol feature flags
 */
export interface ProtocolFeatures {
  /** Binary events supported */
  binaryEvents: boolean;
  /** Compression supported */
  compression: boolean;
  /** Acknowledgments supported */
  acknowledgments: boolean;
  /** Multiple namespaces supported */
  namespaces: boolean;
}

/**
 * Socket.IO specific event types
 */
export interface SocketIOEvents {
  /** Connect to namespace */
  connect: void;
  /** Disconnect from namespace */
  disconnect: { reason: string };
  /** Error in namespace */
  connect_error: Error;
  /** Server acknowledgment */
  ack: { id: number; data: unknown[] };
}

/**
 * Protocol compliance functions
 */
export declare const validatePacket: (
  packet: unknown,
) => ProtocolValidationResult;
export declare const isVersionSupported: (version: number) => boolean;
export declare const getFeatures: (version: number) => ProtocolFeatures;

/**
 * Message serialization format
 */
export type SerializationFormat = "json" | "msgpack" | "cbor";

/**
 * Serialization functions
 */
export declare const serialize: (
  data: unknown,
  format: SerializationFormat,
) => Uint8Array;
export declare const deserialize: (
  data: Uint8Array,
  format: SerializationFormat,
) => unknown;
