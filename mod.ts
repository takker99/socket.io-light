/**
 * Socket.IO Light Client - Main entry point
 *
 * A lightweight Socket.IO client implementation focused on WebSocket transport
 * and modern Web APIs.
 */

// Re-export all types
export type * from "./types/index.ts";
export type * from "./types/implementation.ts";
export type * from "./types/protocol.ts";
export type * from "./types/testing.ts";

// Re-export main interfaces and enums
export {
  ConnectionError,
  DEFAULT_OPTIONS,
  PacketType,
  ProtocolError,
  SocketError,
  SocketState,
  TimeoutError,
} from "./types/index.ts";

export {
  ENGINE_IO_VERSION,
  EnginePacketType,
  PROTOCOL_VERSION,
  ProtocolErrorType,
} from "./types/protocol.ts";
