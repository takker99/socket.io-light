# Socket.IO Light Client Development Plan

## Project Overview

This project aims to create a lightweight alternative to the official
`socket.io-client` package by focusing on essential WebSocket functionality
while eliminating unnecessary polyfills and features that increase bundle size.

## Key Design Principles

### 1. WebSocket-Only Implementation

- Remove polling-xhr transport mechanism
- Only support WebSocket transport for real-time communication
- No fallback to HTTP long-polling

### 2. Web API First Approach

- Use native `EventTarget` instead of `EventEmitter` for event handling
- Implement compression using `CompressionStream`/`DecompressionStream`
- Use Web Streams API instead of Node.js Stream API
- Leverage native browser APIs wherever possible

### 3. WebSocket Instance Injection

- Use native `WebSocket` directly instead of `WebSocketLike` interface
- Allow WebSocket instance injection via `createSocket(webSocket, options)`
- Provide convenience `connect(url, options)` function for browser environments
- Better type safety with `W extends WebSocket` pattern
- Removed `webSocketFactory` option (explicit injection or `connect` helper)

### 4. Pure Function Architecture

- Replace stateless classes with pure functions
- `Parser` class → `encodePacket()` and `decodePacket()` functions
- `Compressor` class → `compress()` and `decompress()` functions
- Protocol validators as pure functions for better tree-shaking

### 4. TypeScript + Deno Development

For detailed coding conventions, see
[coding-conventions.md](./coding-conventions.md).

## API Design Changes from Original socket.io-client

### Event Handling & Acknowledgments

```ts ignore
// Original socket.io-client
socket.on("event", handler);
socket.off("event", handler);
socket.emit("event", data, (ack) => {
  // handle acknowledgment
});

// Light client - EventTarget + Promise-based acks
socket.addEventListener("event", (event) => {
  // event.detail contains the event data
  console.log(event.detail);
});
socket.removeEventListener("event", handler);
const ackData = await socket.emit("event", data);

// Type-safe version with generics
interface Events {
  message: (text: string) => void;
  join: (room: string) => Promise<{ success: boolean }>;
}

const socket = {} as unknown as Socket<Events, Events>; // placeholder for docs

// Strongly typed event listener
socket.addEventListener("message", (event) => {
  // event.detail is typed as string
  console.log(event.detail);
});

// Return type inference from event map
const result = await socket.emit("join", "room1");
// result is typed as { success: boolean }
```

### WebSocket Injection

```ts ignore
// Browser environment
const socket = connect("ws://localhost:3000", options);

// Custom WebSocket / Node.js / Testing
const ws = new WebSocket("ws://localhost:3000"); // or custom implementation
const socket = createSocket(ws, options);
```

### Pure Functions vs Classes

```ts ignore
// Instead of classes, use pure functions
const encoded = encodePacket(packet);
const packet = decodePacket(data);
const compressed = await compress(data, "gzip");
const valid = validatePacket(packet);
```

### Compression

Native `CompressionStream` / `DecompressionStream` (gzip / deflate). No legacy
fallback; unsupported environments are out of scope per project policy.

## Type Safety Design

### Core Type System

Socket.IO Light Client implements a robust type system that provides full type
safety while maintaining compatibility with native `EventTarget` APIs.

#### Generic Socket Class

```ts ignore
// Socket with type parameters for listen/emit events
export declare class Socket<
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
> extends EventTarget {
  // Type-safe emit with return type inference
  emit<K extends EventNames<EmitEvents>>(
    event: K,
    ...args: EventParams<EmitEvents, K>
  ): Promise<EmitEventReturnType<EmitEvents, K>>;

  // Method overloads for type-safe addEventListener
  addEventListener<K extends EventNames<ListenEvents & SocketReservedEvents>>(
    event: K,
    listener: TypedEventListener<ListenEvents & SocketReservedEvents, K>,
    options?: boolean | AddEventListenerOptions,
  ): void;
}
```

#### Event Map Types

```ts ignore
// Default event map - no EventMap constraint needed
export type DefaultEventMap = Record<string, (...args: unknown[]) => unknown>;

// Reserved system events
export interface SocketReservedEvents {
  connect: () => void;
  disconnect: (reason: string, reconnect: boolean) => void;
  error: (error: Error) => void;
  reconnect: (attempt: number) => void;
  reconnect_failed: () => void;
}

// Type utilities for event handling
export type EventNames<T> = keyof T extends string ? keyof T : never;
export type EventParams<T, K extends EventNames<T>> = T[K] extends
  (...args: infer P) => void ? P : never;
export type EmitEventReturnType<T, K extends EventNames<T>> = T[K] extends
  (...args: any[]) => infer R ? R extends void ? void
  : Awaited<R>
  : never;
```

#### TypeScript Event Detail Mapping

```ts ignore
// Maps function parameters to CustomEvent detail type
export type TypedEventListener<T, K extends EventNames<T>> = T[K] extends
  (...args: infer P) => any ? P extends [] ? (event: CustomEvent<void>) => void
  : P extends [infer U] ? (event: CustomEvent<U>) => void
  : (event: CustomEvent<P>) => void
  : never;
```

### Usage Example

```ts ignore
interface ClientToServerEvents {
  hello: (name: string) => void;
  join_room: (roomId: string) => Promise<{ success: boolean; message: string }>;
}

interface ServerToClientEvents {
  welcome: (message: string) => void;
  notification: (data: { type: "info"; content: string }) => void;
}

const socket = {} as unknown as Socket<
  ServerToClientEvents,
  ClientToServerEvents
>; // placeholder

// ✅ Type-safe listeners
socket.addEventListener("welcome", (event) => {
  // event.detail is strongly typed as string
  console.log(event.detail);
});

// ✅ Type-safe emit with return type inference
const result = await socket.emit("join_room", "room123");
// result is typed as { success: boolean; message: string }
```

### Key Design Decisions

1. **No EventMap Interface**: Uses `DefaultEventMap` type alias instead of
   interface constraints
2. **Method Overloading**: Maintains EventTarget compatibility while adding type
   safety
3. **Return Type Inference**: `emit()` return types are inferred from event map
   definitions
4. **Native Event Detail**: Maps function parameters to `CustomEvent.detail`
   property
5. **Reserved Events**: System events are merged with user events for complete
   type coverage

## Bundle Size Reduction Targets

### Eliminated Components

1. **Polling Transport** (~6.8kb from transports/)
   - Remove polling-xhr.js
   - Remove polling.js
   - Keep only websocket.js

2. **WebSocket Polyfills** (estimated ~4-8kb)
   - Remove NodeWebSocket integrations
   - Remove ws library dependencies
   - Use WebSocket instance injection pattern

3. **Compression Libraries** (estimated ~2-4kb)
   - Replace with native CompressionStream/DecompressionStream
   - Remove external compression dependencies

4. **EventEmitter Polyfills** (estimated ~1-2kb)
   - Use native EventTarget
   - Remove component-emitter dependencies

5. **Utility Classes** (estimated ~1-2kb)
   - Replace classes with pure functions
   - Better tree-shaking optimization
   - Use Deno standard library (see
     [coding-conventions.md](./coding-conventions.md) for details)

6. **Node.js Compatibility Layers** (estimated ~2-3kb)
   - Remove Node.js specific polyfills
   - Focus on browser-first implementation

### Expected Bundle Size Reduction

- Current size: ~40kb (from analysis)
- Target reduction: 15-20kb (35-50% reduction)
- Target final size: 20-25kb

## Implementation Structure (Feature-Based)

```
src/
├── types.ts        # Core enums, options, packets, event typing
├── errors.ts       # Error hierarchy
├── socket.ts       # Socket declaration
├── transport.ts    # Transport declarations
├── parser.ts       # encode/decode (placeholder -> spec compliant later)
├── compression.ts  # Compression utilities placeholder
├── protocol.ts     # Protocol constants & types
└── testing.ts      # Test utilities
```

### Current Implementation Status

- **mod.ts**: Complete type definitions with enhanced type safety
- **examples/**: Comprehensive usage examples demonstrating type features
- **Core implementation**: Not yet started (Phase 2)

## Development Phases

### Phase 1: Type Definitions ✅ COMPLETED

- ✅ Define all interfaces and types
- ✅ Remove `WebSocketLike` interface
- ✅ Convert classes to pure functions
- ✅ Promise-based `emit()` method
- ✅ WebSocket instance injection pattern
- ✅ Integration with Deno standard library (see
  [coding-conventions.md](./coding-conventions.md) for details)
- ✅ Type-safe event handling with `DefaultEventMap`
- ✅ Method overloading for `addEventListener`/`removeEventListener`
- ✅ Return type inference for `emit()` method
- ✅ TypeScript generics with `Socket<ListenEvents, EmitEvents>`
- ✅ Reserved events system (`SocketReservedEvents`)
- ✅ Custom event detail type mapping
- Establish API contracts
- Review and iterate on design

### Phase 2: Core Implementation ⏭️ NEXT

- Implement Socket class with EventTarget
- Create WebSocket transport layer
- Add native compression support using CompressionStream
- Implement protocol functions (encode/decode packets) aligned with official
  specs:
  - Socket.IO protocol: https://socket.io/docs/v4/socket-io-protocol/
  - Engine.IO protocol: https://socket.io/docs/v4/engine-io-protocol/
- Add reconnection management (exponential backoff; base = `reconnectionDelay`,
  future factor/jitter options)
  - Follow canonical formulas & ACK policy in
    [runtime-guidelines.md](./runtime-guidelines.md)
- Integration with type-safe event system

### Phase 3: Testing & Optimization

- Unit tests with Deno testing framework
- Bundle size optimization
- Performance benchmarks vs official socket.io-client
- Browser compatibility testing
- Documentation and examples

### Phase 2.5: Unit Test Scaffold (separate document)

This interim phase description has been moved to
[`unit-test-scaffold.md`](./unit-test-scaffold.md) to keep this plan concise.

## Technical Notes

### Type System Implementation Details

For type system implementation details, see the "Type System Design Guidelines"
section in [coding-conventions.md](./coding-conventions.md). For runtime
lifecycle rules (reconnection backoff, event naming, ACK id allocation) see
[runtime-guidelines.md](./runtime-guidelines.md).

### Current Status

✅ **Phase 1 Complete**: All type definitions implemented with enhanced type
safety 🔄 **Phase 2 Ready**: Core implementation can begin with established type
contracts 📋 **Examples Working**: Both type-safety-example.ts and
practical-example.ts compile successfully

- Integration tests with mock WebSocket
- Bundle size analysis and tree-shaking verification
- Performance benchmarking vs original socket.io-client

### Phase 4: Documentation & Migration

- API documentation with JSDoc (see
  [coding-conventions.md](./coding-conventions.md) for details)
- Migration guide from socket.io-client
- Usage examples for browser and Node.js
- Performance comparison documentation

## Current Status (Updated)

### ✅ Completed

- Type definitions architecture
- WebSocket injection pattern
- Promise-based acknowledgments
- Pure function conversion
- Deno standard library integration
- Bundle size reduction strategy

### 🔄 In Progress

- Ready to begin core implementation

### ⏭️ Next Steps

- Implement Socket class extending EventTarget
- Create WebSocket transport implementation
- Replace placeholder parser with spec-compliant encoder/decoder
- Add native compression utilities
- Protocol parsing functions

## Compatibility Considerations

### Breaking Changes Accepted

- API changes from EventEmitter to EventTarget pattern
- Promise-based acknowledgments instead of callbacks
- WebSocket instance injection requirement
- No automatic fallback to polling
- Pure functions instead of stateful classes
- Removal of `WebSocketLike` interface

### Bundle Size Impact Analysis

| Component           | Original         | Light Client       | Impact       |
| ------------------- | ---------------- | ------------------ | ------------ |
| EventEmitter        | Bundled (~1-2kb) | Native EventTarget | ✅ Removed   |
| WebSocket polyfills | Bundled (~4-8kb) | External injection | ✅ Removed   |
| Compression libs    | Bundled (~2-4kb) | Native APIs        | ✅ Removed   |
| Utility classes     | Classes (~1-2kb) | Pure functions     | ✅ Optimized |
| Polling transport   | Bundled (~6.8kb) | Not supported      | ✅ Removed   |
| Node.js polyfills   | Bundled (~2-3kb) | Browser-focused    | ✅ Removed   |

**Total estimated reduction: 17-25kb (42-62% smaller)**

### Technology Modernization

| Feature         | Original          | Light Client          | Benefits              |
| --------------- | ----------------- | --------------------- | --------------------- |
| Events          | EventEmitter      | EventTarget           | Native browser API    |
| Acknowledgments | Callbacks         | Promises              | Modern async patterns |
| Compression     | zlib polyfills    | CompressionStream     | Native performance    |
| Utilities       | Custom classes    | Pure functions + @std | Better tree-shaking   |
| WebSocket       | Bundled polyfills | Injection pattern     | Flexible deployment   |

### Migration Strategy

- Provide clear migration documentation
- Include comparison table with original client
- Offer adapter patterns for common use cases

## Technical Dependencies

### Runtime Dependencies (Minimal)

- Native Web APIs only
- No external libraries in final bundle

### Development Dependencies

- TypeScript for type safety
- Deno for development environment
- esbuild for bundle analysis
- Testing framework (Deno built-in)

## Success Metrics

1. **Bundle Size**: Achieve <25kb minified bundle
2. **Performance**: Maintain comparable connection speed
3. **Compatibility**: Support modern browsers (ES2020+)
4. **Type Safety**: 100% TypeScript coverage
5. **Testing**: >90% code coverage

## Risks and Mitigations

### Risk: Protocol Implementation Detail Drift

- **Issue**: Placeholder parser diverges from Socket.IO & Engine.IO protocols
- **Mitigation**: Replace early in Phase 2 following official spec documents

### Risk: API Breaking Changes

- **Issue**: Different API from original socket.io-client
- **Mitigation**: Provide migration tools and clear documentation

### Risk: Feature Parity

- **Issue**: Missing features from original client
- **Mitigation**: Focus on core features, document limitations
