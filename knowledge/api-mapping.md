# Socket.IO Light Client API Mapping

This document maps the type definitions in Socket.IO Light Client to the
corresponding APIs in the original socket.io-client@4.8.1.

## Core Architecture Mapping

### Package Structure

```
Original socket.io-client/lib/
├── index.ts          -> mod.ts (main entry point)
├── manager.ts        -> src/implementation.ts (SocketImplementation, ReconnectionManager)
├── socket.ts         -> src/index.ts (ISocket interface)
└── url.ts           -> src/index.ts (URLBuilderOptions)

Original engine.io-client/lib/
├── socket.ts         -> src/index.ts (ITransport interface)
├── transport.ts      -> src/index.ts (ITransport interface)
└── transports/
   └── websocket.ts  -> src/implementation.ts (WebSocketTransportConfig)
```

## Main API Classes Mapping

### 1. Socket Class (`Socket` class)

| Original socket.io-client       | Socket.IO Light                                        | Notes                                    |
| ------------------------------- | ------------------------------------------------------ | ---------------------------------------- |
| `Socket extends Emitter`        | `Socket<ListenEvents, EmitEvents> extends EventTarget` | EventEmitter → EventTarget with generics |
| `socket.id: string`             | `readonly id: string \| null`                          | Same property                            |
| `socket.connected: boolean`     | `readonly connected: boolean`                          | Same property                            |
| `socket.disconnected: boolean`  | `state === SocketState.DISCONNECTED`                   | Replaced with state enum                 |
| `socket.io: Manager`            | `readonly options: SocketOptions`                      | Manager reference → options              |
| `socket.on(event, handler)`     | `addEventListener(event, handler)`                     | EventTarget API with type safety         |
| `socket.off(event, handler)`    | `removeEventListener(event, handler)`                  | EventTarget API with type safety         |
| `socket.emit(event, data, ack)` | `emit(event, data): Promise<ReturnType>`               | **Promise-based with type inference**    |
| `socket.connect()`              | `connect(): Promise<void>`                             | Async/await pattern                      |
| `socket.disconnect()`           | `disconnect(reason?): Promise<void>`                   | Async/await pattern                      |
| `socket.send(data)`             | `send(data)`                                           | Same method                              |

#### Type Safety Enhancements

```ignore
// Original socket.io-client
const socket = io<ServerToClientEvents, ClientToServerEvents>(url);
socket.on('message', (data) => { /* data is any */ });
socket.emit('message', data, (ack) => { /* callback-based */ });

// Socket.IO Light with enhanced type safety
// Using a placeholder cast for documentation purposes
const socket = {} as unknown as Socket<ServerToClientEvents, ClientToServerEvents>;
socket.addEventListener('message', (event) => {
  // event.detail is strongly typed
  console.log(event.detail);
});
const result = await socket.emit('message', data);
// result type inferred from event map
```

### 2. WebSocket Injection (NEW)

| Original socket.io-client   | Socket.IO Light                    | Notes                                       |
| --------------------------- | ---------------------------------- | ------------------------------------------- |
| `io(url, options)`          | `createSocket(webSocket, options)` | **WebSocket instance injection**            |
| `new Manager(url, options)` | `connect(url, options)`            | Convenience function using native WebSocket |
| Bundled WebSocket polyfills | External WebSocket injection       | **Significant bundle size reduction**       |
| `socket.io.opts`            | `socket.options`                   | Direct options access                       |

### 3. Transport Layer (`Transport` class)

| Original engine.io-client | Socket.IO Light                 | Notes                      |
| ------------------------- | ------------------------------- | -------------------------- |
| `Engine extends Emitter`  | `Transport extends EventTarget` | EventEmitter → EventTarget |
| `engine.readyState`       | `readonly state: SocketState`   | String state → enum        |
| `engine.transport`        | Single WebSocket transport      | **No transport switching** |
| `engine.send(data)`       | `send(packet)`                  | Packet-based sending       |
| `engine.close()`          | `close(reason?)`                | With optional reason       |

### 4. Utility Classes → Pure Functions

| Original socket.io-client | Socket.IO Light                                         | Notes                   |
| ------------------------- | ------------------------------------------------------- | ----------------------- |
| `Parser` class            | `encodePacket(packet)`, `decodePacket(data)`            | **Stateless functions** |
| Compression classes       | `compress(data, format)`, `decompress(data, format)`    | **Native Web APIs**     |
| Protocol validators       | `validatePacket(packet)`, `isVersionSupported(version)` | **Pure functions**      |
| Message serializers       | `serialize(data, format)`, `deserialize(data, format)`  | **Function-based**      |

## Event System Mapping

### Original EventEmitter Events → EventTarget Events

| Original Event       | Light Client Event   | Event Detail Type                                   |
| -------------------- | -------------------- | --------------------------------------------------- |
| `'connect'`          | `'connect'`          | `CustomEvent<void>`                                 |
| `'disconnect'`       | `'disconnect'`       | `CustomEvent<{reason: string, reconnect: boolean}>` |
| `'error'`            | `'error'`            | `CustomEvent<Error>`                                |
| `'connect_error'`    | `'error'`            | `CustomEvent<Error>`                                |
| `'reconnect'`        | `'reconnect'`        | `CustomEvent<{attempt: number}>`                    |
| `'reconnect_failed'` | `'reconnect_failed'` | `CustomEvent<void>`                                 |
| `'message'`          | `'message'`          | `CustomEvent<unknown>`                              |
| Custom events        | Custom events        | `CustomEvent<unknown>`                              |

### Event Handler Patterns

```ignore
// Original socket.io-client
socket.on("connect", () => {});
socket.on("custom-event", (data) => {});
socket.emit("event", data, (ack) => {
  // Handle acknowledgment
});

// Socket.IO Light
socket.addEventListener("connect", (event) => {});
socket.addEventListener("custom-event", (event) => {
  const data = event.detail;
});
// Promise-based acknowledgments
const ackData = await socket.emit("event", data);
```

### Factory Function Patterns

```ignore
// Original socket.io-client
import { io } from "socket.io-client";
const socket = io("ws://localhost:3000");

// Socket.IO Light - WebSocket injection
import { connect, createSocket } from "@takker/socket.io-light";

// Method 1: WebSocket injection (recommended for Node.js/testing)
const ws = new WebSocket("ws://localhost:3000");
const socket = createSocket(ws, { namespace: "/chat" });

// Method 2: Convenience function (browser)
const socket = connect("ws://localhost:3000", { namespace: "/chat" });
```

## Options Mapping

### SocketOptions

| Original (ManagerOptions + SocketOptions) | Light Client (SocketOptions)       | Notes                 |
| ----------------------------------------- | ---------------------------------- | --------------------- |
| `autoConnect: boolean`                    | `autoReconnect: boolean`           | Similar concept       |
| `reconnection: boolean`                   | `autoReconnect: boolean`           | Renamed               |
| `reconnectionDelay: number`               | `reconnectionDelay: number`        | Same                  |
| `reconnectionAttempts: number`            | `maxReconnectionAttempts: number`  | Renamed               |
| `timeout: number`                         | `timeout: number`                  | Same                  |
| `forceNew: boolean`                       | Not supported                      | Simplified            |
| `multiplex: boolean`                      | Not supported                      | Single namespace only |
| `transports: string[]`                    | Not configurable                   | WebSocket only        |
| `upgrade: boolean`                        | Not supported                      | No transport upgrade  |
| `query: object`                           | `query?: Record<string, string>`   | Same                  |
| `extraHeaders: object`                    | `headers?: Record<string, string>` | Renamed               |

### New Options in Light Client

| Light Client Option                   | Purpose              | Notes                 |
| ------------------------------------- | -------------------- | --------------------- |
| `webSocketFactory?: WebSocketFactory` | Dependency injection | For Node.js/testing   |
| `compression: CompressionOptions`     | Native compression   | Using Web Streams API |

## Transport System Mapping

### Original Engine.IO Transports → Light Client

| Original Transport | Light Client     | Notes                |
| ------------------ | ---------------- | -------------------- |
| `polling-xhr.js`   | ❌ Removed       | WebSocket only       |
| `polling.js`       | ❌ Removed       | WebSocket only       |
| `websocket.js`     | `ITransport`     | Core transport       |
| `webtransport.js`  | ❌ Not supported | Future consideration |

### WebSocket Configuration

| Original engine.io-client | Light Client       | Notes                |
| ------------------------- | ------------------ | -------------------- |
| `WebSocket` (native)      | `WebSocketFactory` | Dependency injection |
| `NodeWebSocket`           | External injection | Not bundled          |
| `ws` library              | External injection | Not bundled          |

## Protocol Support Mapping

### Socket.IO Protocol

| Protocol Feature | Original      | Light Client             | Notes                  |
| ---------------- | ------------- | ------------------------ | ---------------------- |
| Protocol version | v5            | v5                       | Same                   |
| Packet types     | All types     | All types                | Same support           |
| Binary events    | Supported     | Supported                | Native Uint8Array      |
| Namespaces       | Full support  | Simplified               | Single namespace focus |
| Acknowledgments  | Supported     | Supported                | Same API               |
| Compression      | External libs | Native CompressionStream | Web API based          |

### Engine.IO Protocol

| Protocol Feature  | Original  | Light Client     | Notes          |
| ----------------- | --------- | ---------------- | -------------- |
| Protocol version  | v4        | v4               | Same           |
| Transport upgrade | Supported | ❌ Not supported | WebSocket only |
| Polling fallback  | Supported | ❌ Not supported | WebSocket only |
| Ping/Pong         | Supported | Supported        | Same mechanism |

## Bundle Size Impact

### Removed Components (from original analysis)

| Component                   | Original Size | Light Client             | Savings              |
| --------------------------- | ------------- | ------------------------ | -------------------- |
| `polling-xhr.js`            | ~3.0kb        | ❌ Removed               | 3.0kb                |
| `polling.js`                | ~1.2kb        | ❌ Removed               | 1.2kb                |
| WebSocket polyfills         | ~4-8kb        | External injection       | 4-8kb                |
| EventEmitter                | ~1-2kb        | Native EventTarget       | 1-2kb                |
| Compression libs            | ~2-4kb        | Native CompressionStream | 2-4kb                |
| Node.js compatibility       | ~2-3kb        | Browser focus            | 2-3kb                |
| **Total estimated savings** |               |                          | **15-20kb (35-50%)** |

## Migration Guide

### Breaking Changes

1. **Event System**: `on/off` → `addEventListener/removeEventListener`
2. **Async API**: `connect()` and `disconnect()` return Promises
3. **Acknowledgments**: `emit(event, data, callback)` →
   `emit(event, data): Promise<unknown>`
4. **Transport**: WebSocket only, no polling fallback
5. **WebSocket Injection**: Must provide WebSocket instance for createSocket()
6. **Utility Classes**: Stateless functions instead of classes
7. **Interface Removal**: `WebSocketLike` removed, native `WebSocket` required

### Compatible Features

1. **Core emit()**: Same event emission concept
2. **Protocol**: Full Socket.IO v5 protocol support
3. **Binary data**: Improved with native Uint8Array
4. **Reconnection**: Same logical behavior
5. **Error handling**: Similar patterns with EventTarget
6. **Namespace**: Single namespace support maintained

### New Features

1. **Promise-based acknowledgments**: Cleaner async handling
2. **Native compression**: CompressionStream/DecompressionStream
3. **Pure functions**: Stateless utilities for better tree-shaking
4. **Deno standard library**: Integration with @std/bytes for utilities (see
   [coding-conventions.md](./coding-conventions.md) for details)
5. **Enhanced type safety**: Stricter TypeScript types throughout (see
   [coding-conventions.md](./coding-conventions.md) for details)

## Implementation Notes

### Key Design Decisions

For detailed implementation guidelines, see
[coding-conventions.md](./coding-conventions.md).

1. **EventTarget over EventEmitter**: Leverages native browser APIs
2. **WebSocket only**: Eliminates transport complexity and bundle size
3. **WebSocket injection**: Flexible WebSocket implementation for different
   environments
4. **Native compression**: Uses CompressionStream instead of external libraries
5. **Pure functions**: Stateless utilities for better tree-shaking and bundle
   optimization
6. **Promise-based acknowledgments**: Modern async/await pattern
7. **TypeScript first**: Strict typing throughout the codebase
8. **Deno standard library**: Use @std/bytes instead of custom utilities

### Architecture Simplifications

// Original architecture (complex): // Manager -> Engine -> Transport ->
WebSocket -> Namespaces -> Sockets // Light client architecture (simplified): //
createSocket(WebSocket, options) -> Socket -> Transport -> WebSocket

### External Dependencies

For external dependencies and Deno configuration details, see the "Development
Environment and Tools" section in
[coding-conventions.md](./coding-conventions.md).

### Compatibility Layer Considerations

For easier migration, a compatibility layer could be created:

```typescript
// Compatibility wrapper (optional)
interface SocketIOCompatible {
  on(event: string, handler: Function): void;
  off(event: string, handler: Function): void;
  // ... other compatibility methods
}
```

This mapping shows that Socket.IO Light maintains the core functionality while
significantly reducing bundle size through strategic simplifications and modern
Web API usage.
