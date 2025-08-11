/**
 * Socket.IO protocol specific type definitions
 *
 * These types define the Socket.IO protocol implementation details.
 */

import type { PacketType } from "./types.ts";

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
  /** Engine.IO packet type discriminator */
  type: EnginePacketType;
  /** Optional textual or binary payload */
  data?: string | Uint8Array;
}

/**
 * Socket.IO packet with namespace support
 */
export interface NamespacedPacket {
  /** Socket.IO packet type discriminator */
  type: PacketType;
  /** Namespace the packet targets ("/" if omitted). */
  namespace: string;
  /** Payload data (format determined by event semantics). */
  data?: unknown;
  /** Acknowledgment id if expecting a response. */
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
/**
 * Validate an arbitrary decoded value against expected Socket.IO packet shape.
 * The runtime implementation will perform structural checks and return a
 * machine-readable result rather than throwing.
 *
 * @param packet - Candidate packet value (post-deserialization).
 */
export declare const validatePacket: (
  packet: unknown,
) => ProtocolValidationResult;

/**
 * Determine whether a protocol version is supported by this client build.
 *
 * @param version - Socket.IO protocol version number.
 */
export declare const isVersionSupported: (version: number) => boolean;

/**
 * Retrieve feature flags enabled for a given protocol version. Used for
 * graceful degradation and negotiating optional capabilities.
 *
 * @param version - Socket.IO protocol version number.
 */
export declare const getFeatures: (version: number) => ProtocolFeatures;

/**
 * Message serialization format
 */
export type SerializationFormat = "json" | "msgpack" | "cbor";

/**
 * Serialization functions
 */
/**
 * Serialize arbitrary application data into bytes according to the selected
 * format (JSON/msgpack/CBOR). Actual implementation will select optimized
 * encoder.
 *
 * @param data - Value to serialize.
 * @param format - Serialization format.
 */
export declare const serialize: (
  data: unknown,
  format: SerializationFormat,
) => Uint8Array;

/**
 * Inverse of {@link serialize}; turn bytes back into structured data.
 *
 * @param data - Encoded bytes.
 * @param format - Serialization format originally used.
 */
export declare const deserialize: (
  data: Uint8Array,
  format: SerializationFormat,
) => unknown;
