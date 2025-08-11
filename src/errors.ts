/**
 * Error hierarchy for Socket.IO Light Client.
 *
 * All custom errors extend from {@link SocketError} providing a `code` field
 * that can be used for programmatic error handling. Each subclass represents
 * a specific failure domain (connection, timeout, protocol, etc.).
 */

/**
 * Base error for all socket related failures.
 *
 * @example
 * try {
 *   // ...
 * } catch (e) {
 *   if (e instanceof SocketError) {
 *     console.error(e.code, e.message);
 *   }
 * }
 */
export class SocketError extends Error {
  /**
   * Create a new SocketError.
   *
   * @param message Human readable error message.
   * @param code Stable machine-readable error code.
   * @param details Optional structured metadata for debugging.
   */
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "SocketError";
  }
}

/**
 * Raised when establishing or maintaining a connection fails.
 * Typical causes: DNS issues, refused TCP connection, unexpected close.
 */
export class ConnectionError extends SocketError {
  /**
   * Create a new ConnectionError.
   *
   * @param message Description of connection failure.
   * @param details Optional metadata (e.g. close event, status code).
   */
  constructor(message: string, details?: unknown) {
    super(message, "CONNECTION_ERROR", details);
    this.name = "ConnectionError";
  }
}

/**
 * Raised when an operation exceeds an expected time budget.
 * Used for connection handshake and acknowledgments timeouts.
 */
export class TimeoutError extends SocketError {
  /**
   * Create a new TimeoutError.
   *
   * @param message Description of what timed out.
   * @param details Optional metadata (e.g. elapsed time, operation id).
   */
  constructor(message: string, details?: unknown) {
    super(message, "TIMEOUT_ERROR", details);
    this.name = "TimeoutError";
  }
}

/**
 * Raised when protocol semantics are violated (malformed packets, version
 * mismatch, unexpected frame ordering, etc.).
 */
export class ProtocolError extends SocketError {
  /**
   * Create a new ProtocolError.
   *
   * @param message Description of protocol violation.
   * @param details Optional metadata (e.g. offending packet content).
   */
  constructor(message: string, details?: unknown) {
    super(message, "PROTOCOL_ERROR", details);
    this.name = "ProtocolError";
  }
}
