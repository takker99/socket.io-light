# Socket.IO Light Client - AI Agent Instructions

## Project Architecture

This is a **lightweight Socket.IO client** focused on WebSocket-only transport
and modern Web APIs. The core design principle is replacing Node.js patterns
with native browser APIs:

- **EventTarget over EventEmitter**: Use
  `addEventListener`/`removeEventListener` instead of `on`/`off`
- **Promise-based over callback**: `socket.emit()` returns Promise with type
  inference
- **WebSocket injection**: Accept native `WebSocket` instances instead of
  polyfills
- **Pure functions over classes**: Parser/compressor as functions, not stateful
  classes
- **Native compression**: Use `CompressionStream`/`DecompressionStream` Web APIs

## Development Environment

- **Runtime**: Deno (not Node.js) - configure VSCode with Deno extension
- **Package manager**: Uses JSR imports in `deno.json`, not npm
- **Standards**: 100-char line width, 2-space indent, explicit TypeScript types

## Key File Patterns

### Architecture Documentation

- `knowledge/development-plan.md`: Complete project roadmap and implementation
  phases
- `knowledge/api-mapping.md`: Compatibility mapping from original
  socket.io-client
- `knowledge/coding-conventions.md`: Deno-specific coding standards and
  guidelines
- `mod.ts`: Main export file - all public APIs exported from here

## Critical Implementation Details

### WebSocket Instance Injection Pattern

```ts ignore
// NOT: const socket = io("ws://localhost:3000")
// INSTEAD: Accept WebSocket instances
const webSocket = new WebSocket("ws://localhost:3000");
const socket = createSocket(webSocket, options);
```

### Promise-Based Emit with Type Safety

```typescript
// NOT: socket.emit("event", data, (response) => {})
// INSTEAD: const response = await socket.emit("event", data);
```

### EventTarget Integration

```typescript
// NOT: socket.on("connect", handler)
// INSTEAD: socket.addEventListener("connect", handler)
```

## Development Commands

- `deno task test`: Run tests in parallel with doc tests
  (`--doc --parallel --shuffle --no-check`)
- `deno task check`: Full validation including format, lint, type-check, test,
  and publish dry-run
- `deno task fix`: Auto-fix format/lint issues and validate with publish dry-run
- `deno task type-check`: Type check all TypeScript files including remote
  dependencies
- `deno task coverage`: Generate test coverage report with HTML output
- `deno task doc`: Generate HTML documentation from JSDoc comments

## Bundle Size Goals

Target: **20-25kb minified** (vs 40kb socket.io-client)

- Remove Engine.IO polling fallbacks
- Use native compression instead of bundled polyfills
- Tree-shakeable pure functions over classes

## Current Status

**Phase 1 Complete**: All type definitions with enhanced type safety **Phase 2
In Progress**: Core Socket class implementation using EventTarget

Reference `knowledge/development-plan.md` for detailed roadmap and
`knowledge/api-mapping.md` for compatibility mapping from original
socket.io-client.
