# Socket.IO Light Client

A lightweight Socket.IO client implementation focused on WebSocket transport and
modern Web APIs.

## Overview

This project aims to significantly reduce bundle size compared to the official
`socket.io-client` by:

- **WebSocket-only transport** - No polling fallbacks
- **Native Web APIs** - Using `EventTarget`, `CompressionStream`, Web Streams
- **Dependency injection** - External WebSocket polyfill injection
- **Tree-shaking friendly** - Modular design for optimal bundling

## Bundle Size Comparison

| Package                  | Size (minified) | Size (gzipped) |
| ------------------------ | --------------- | -------------- |
| socket.io-client@4.8.1   | ~40kb           | ~15kb          |
| socket.io-light (target) | **~20-25kb**    | **~8-10kb**    |

## API Design

### Event Handling (Native EventTarget)

```typescript
import { createSocket } from "@takker/socket.io-light";

const socket = createSocket("ws://localhost:3000");

// Native EventTarget API
socket.addEventListener("connect", () => {
  console.log("Connected!");
});

socket.addEventListener("message", (event) => {
  console.log("Message:", event.detail);
});

socket.addEventListener("custom-event", (event) => {
  console.log("Custom event data:", event.detail);
});
```

### Connection Management

```typescript
import { createSocket } from "@takker/socket.io-light";

const socket = createSocket("ws://localhost:3000");

// Connect to server
await socket.connect();

// Emit events
socket.emit("message", { text: "Hello server!" });

// Emit with acknowledgment
socket.emit("request", data, (response) => {
  console.log("Server response:", response);
});

// Disconnect
await socket.disconnect();
```

### Configuration

```typescript
import { createSocket } from "@takker/socket.io-light";

const socket = createSocket("ws://localhost:3000", {
  // Auto-reconnection settings
  autoReconnect: true,
  reconnectionDelay: 1000,
  maxReconnectionAttempts: 5,

  // Compression (uses native CompressionStream)
  compression: {
    enabled: true,
    format: "gzip",
    threshold: 1024,
  },

  // Custom WebSocket factory (for Node.js or testing)
  webSocketFactory: (url) => new CustomWebSocket(url),

  // Connection timeout
  timeout: 10000,
});
```

### TypeScript Support

Full TypeScript support with strict typing:

```typescript
import {
  createSocket,
  type Socket,
  type SocketEventMap,
} from "@takker/socket.io-light";

const socket = createSocket("ws://localhost:3000");

// Type-safe event handling
socket.addEventListener("connect", (event) => {
  // event is properly typed
});

// Custom event types
interface MyEvents extends SocketEventMap {
  "user-message": CustomEvent<{ user: string; message: string }>;
}

// Type-safe custom events
socket.addEventListener<MyEvents>(
  "user-message",
  (event: MyEvents["user-message"]) => {
    const { user, message } = event.detail;
  },
);
```

## Key Differences from socket.io-client

### ✅ Advantages

- **Smaller bundle size** (~50% reduction)
- **Native Web APIs** (better performance)
- **Modern TypeScript** (strict typing)
- **Tree-shaking friendly**
- **No legacy polyfills**

### ⚠️ Trade-offs

- **WebSocket only** (no polling fallback)
- **Modern browsers only** (ES2022+)
- **Different API** (EventTarget vs EventEmitter)
- **External WebSocket injection** required for Node.js

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires support for:

- WebSocket API
- CompressionStream/DecompressionStream
- EventTarget
- Web Streams API

## Development

Built with:

- **TypeScript** for type safety
- **Deno** for development environment
- **Web Standards** for maximum compatibility

```bash
# Development commands
deno task check    # Type checking
deno task test     # Run tests
deno task lint     # Lint code
deno task build    # Build bundle
```

## Architecture

```
src/
├── types/           # TypeScript definitions
│   ├── index.ts     # Core interfaces
│   ├── implementation.ts  # Implementation types
│   ├── protocol.ts  # Protocol specific types
│   └── testing.ts   # Test utilities
├── core/           # Core implementation
├── transports/     # WebSocket transport
├── compression/    # Native compression
└── utils/          # Utilities
```

## Implementation Status

- [x] **Type Definitions** - Complete API design
- [ ] **Core Socket** - Main socket implementation
- [ ] **WebSocket Transport** - WebSocket-only transport
- [ ] **Protocol Parser** - Socket.IO protocol handling
- [ ] **Compression** - Native compression support
- [ ] **Reconnection** - Auto-reconnection logic
- [ ] **Testing** - Comprehensive test suite
- [ ] **Documentation** - API documentation

## Migration from socket.io-client

### Event Handling

```typescript ignore
// Old (socket.io-client)
socket.on("event", handler);
socket.off("event", handler);

// New (socket.io-light)
socket.addEventListener("event", handler);
socket.removeEventListener("event", handler);
```

### Error Handling

```typescript ignore
// Old
socket.on("connect_error", (error) => {});

// New
socket.addEventListener("error", (event) => {
  const error = event.detail;
});
```

### Acknowledgments

```typescript ignore
// Same API for emitting with ack
socket.emit("request", data, (response) => {
  console.log(response);
});
```

## License

MIT
