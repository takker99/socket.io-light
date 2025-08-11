/**
 * Test utilities and mock types for Socket.IO Light Client
 *
 * These types define testing interfaces and mock implementations.
 */

import type { Packet, SocketState } from "./types.ts";
import type { Socket } from "./socket.ts";
import type { Transport } from "./transport.ts";

/**
 * Mock WebSocket implementation for testing
 */
export interface MockWebSocket {
  /** Connection URL */
  readonly url: string;
  /** Ready state */
  readyState: number;
  /** Protocol */
  protocol: string;
  /** Extensions */
  extensions: string;
  /** Binary type */
  binaryType: "blob" | "arraybuffer";

  /** Event handlers */
  onopen: ((event: Event) => void) | null;
  /** Fired when the connection closes. */
  onclose: ((event: CloseEvent) => void) | null;
  /** Fired on connection level error. */
  onerror: ((event: Event) => void) | null;
  /** Fired when a message frame arrives. */
  onmessage: ((event: MessageEvent) => void) | null;

  /**
   * Send data
   * @param data - Data to send
   */
  send(data: string | ArrayBuffer | Blob | ArrayBufferView): void;

  /**
   * Close connection
   * @param code - Close code
   * @param reason - Close reason
   */
  close(code?: number, reason?: string): void;

  /**
   * Add event listener
   */
  addEventListener(type: string, listener: EventListener): void;

  /**
   * Remove event listener
   */
  removeEventListener(type: string, listener: EventListener): void;

  /**
   * Dispatch event
   */
  dispatchEvent(event: Event): boolean;
}

/**
 * Mock WebSocket factory
 */
export interface MockWebSocketFactory {
  /**
   * Create mock WebSocket
   * @param url - Connection URL
   * @param protocols - Protocols
   */
  create(url: string, protocols?: string | string[]): MockWebSocket;

  /**
   * Get created instances
   */
  getInstances(): MockWebSocket[];

  /**
   * Clear instances
   */
  clear(): void;
}

/**
 * Test scenario configuration
 */
export interface TestScenario {
  /** Scenario name */
  name: string;
  /** Description */
  description: string;
  /** Setup function */
  setup?: () => Promise<void> | void;
  /** Cleanup function */
  teardown?: () => Promise<void> | void;
  /** Test timeout */
  timeout?: number;
}

/**
 * Connection test utilities
 */
export interface ConnectionTester {
  /**
   * Test successful connection
   * @param socket - Socket instance
   */
  testConnection(socket: Socket): Promise<void>;

  /**
   * Test connection failure
   * @param socket - Socket instance
   * @param expectedError - Expected error
   */
  testConnectionFailure(socket: Socket, expectedError: string): Promise<void>;

  /**
   * Test reconnection
   * @param socket - Socket instance
   * @param disconnectReason - Reason for disconnection
   */
  testReconnection(socket: Socket, disconnectReason: string): Promise<void>;
}

/**
 * Protocol test utilities
 */
export interface ProtocolTester {
  /**
   * Test packet encoding/decoding
   * @param packet - Test packet
   */
  testPacketRoundtrip(packet: Packet): Promise<void>;

  /**
   * Test binary packet handling
   * @param data - Binary data
   */
  testBinaryPacket(data: Uint8Array): Promise<void>;

  /**
   * Test malformed packet handling
   * @param malformedData - Malformed packet data
   */
  testMalformedPacket(malformedData: string | Uint8Array): Promise<void>;
}

/**
 * Performance test configuration
 */
export interface PerformanceTestConfig {
  /** Number of messages to send */
  messageCount: number;
  /** Message size in bytes */
  messageSize: number;
  /** Concurrent connections */
  connectionCount: number;
  /** Test duration in milliseconds */
  duration: number;
}

/**
 * Performance test results
 */
export interface PerformanceTestResult {
  /** Messages per second */
  messagesPerSecond: number;
  /** Average latency in milliseconds */
  averageLatency: number;
  /** 95th percentile latency */
  p95Latency: number;
  /** 99th percentile latency */
  p99Latency: number;
  /** Memory usage in bytes */
  memoryUsage: number;
  /** Connection establishment time */
  connectionTime: number;
}

/**
 * Bundle size test configuration
 */
export interface BundleSizeConfig {
  /** Target bundle size in bytes */
  targetSize: number;
  /** Warning threshold (percentage above target) */
  warningThreshold: number;
  /** Error threshold (percentage above target) */
  errorThreshold: number;
}

/**
 * Bundle analysis result
 */
export interface BundleAnalysisResult {
  /** Total bundle size */
  totalSize: number;
  /** Gzipped size */
  gzipSize: number;
  /** Module breakdown */
  modules: Array<{
    name: string;
    size: number;
    percentage: number;
  }>;
  /** Tree-shaking effectiveness */
  treeShakingRatio: number;
}

/**
 * Mock server for testing
 */
export interface MockServer {
  /** Server URL */
  readonly url: string;
  /** Server state */
  readonly state: "stopped" | "starting" | "running" | "stopping";

  /**
   * Start mock server
   * @param port - Port number
   */
  start(port?: number): Promise<void>;

  /**
   * Stop mock server
   */
  stop(): Promise<void>;

  /**
   * Send message to all connected clients
   * @param event - Event name
   * @param data - Event data
   */
  broadcast(event: string, data?: unknown): void;

  /**
   * Send message to specific client
   * @param clientId - Client ID
   * @param event - Event name
   * @param data - Event data
   */
  emit(clientId: string, event: string, data?: unknown): void;

  /**
   * Get connected clients
   */
  getClients(): string[];

  /**
   * Simulate connection error
   * @param clientId - Client ID
   * @param error - Error to simulate
   */
  simulateError(clientId: string, error: Error): void;

  /**
   * Simulate network delay
   * @param delay - Delay in milliseconds
   */
  simulateDelay(delay: number): void;
}

/**
 * Test assertions for Socket.IO specific behavior
 */
export interface SocketAssertions {
  /**
   * Assert socket state
   * @param socket - Socket instance
   * @param expectedState - Expected state
   */
  assertState(socket: Socket, expectedState: SocketState): void;

  /**
   * Assert socket is connected
   * @param socket - Socket instance
   */
  assertConnected(socket: Socket): void;

  /**
   * Assert socket is disconnected
   * @param socket - Socket instance
   */
  assertDisconnected(socket: Socket): void;

  /**
   * Assert event was fired
   * @param socket - Socket instance
   * @param eventName - Event name
   * @param timeout - Timeout in milliseconds
   */
  assertEventFired(
    socket: Socket,
    eventName: string,
    timeout?: number,
  ): Promise<void>;

  /**
   * Assert packet was sent
   * @param transport - Transport instance
   * @param expectedPacket - Expected packet
   */
  assertPacketSent(transport: Transport, expectedPacket: Partial<Packet>): void;
}

/**
 * Test environment configuration
 */
export interface TestEnvironment {
  /** Browser environment simulation */
  browser: {
    userAgent: string;
    webSocketSupport: boolean;
    compressionSupport: boolean;
  };
  /** Network conditions */
  network: {
    latency: number;
    bandwidth: number;
    packetLoss: number;
  };
  /** Feature flags for testing */
  features: {
    binarySupport: boolean;
    compressionEnabled: boolean;
    reconnectionEnabled: boolean;
  };
}
