# Socket.IO Light Client Coding Conventions

## Overview

Coding conventions and technical guidelines for maintaining consistency and code
quality in Socket.IO Light Client development.

## Development Environment and Tools

### Required Tools

- **Deno**: Primary development environment
- **TypeScript**: Full TypeScript implementation
- **VSCode**: Recommended editor (Deno extension required)

### Deno Configuration

```json
// deno.json
{
  "imports": {
    "@std/bytes": "jsr:@std/bytes@^1.0.6"
  },
  "lint": {
    "rules": {
      "tags": ["recommended"]
    }
  },
  "fmt": {
    "useTabs": false,
    "lineWidth": 100,
    "indentWidth": 2,
    "semiColons": true,
    "singleQuote": false,
    "proseWrap": "preserve"
  }
}
```

## TypeScript Coding Conventions

### Runtime Behavior vs Style

Operational runtime rules (reconnection backoff, event naming, ACK id
allocation) are documented separately in `runtime-guidelines.md` to keep this
file focused on style & type design. Consult that file before introducing or
modifying lifecycle logic.

### 1. Type Safety

- **Strict Type Checking**: Use `strict: true`
- **Explicit Type Annotations**: Provide explicit types for complex functions
  and important interfaces
- **any Type Restrictions**: Use sparingly, and always comment with
  `// deno-lint-ignore no-explicit-any`

```ts ignore
// ✅ Good example
export type EventNames<T> = keyof T extends string ? keyof T : never;

// ✅ Required any with comment
export type TypedEventListener<T, K extends EventNames<T>> = T[K] extends // deno-lint-ignore no-explicit-any
(...args: infer P) => any ? P extends [] ? (event: CustomEvent<void>) => void
  : P extends [infer U] ? (event: CustomEvent<U>) => void
  : (event: CustomEvent<P>) => void
  : never;

// ❌ Avoid
function processData(data: any): any {
  return data;
}
```

### 2. Generics

- **Default Type Parameters**: Set appropriate default values
- **Clear Constraints**: Use extends for proper type constraints
- **Type Inference**: Leverage return type inference

```ts ignore
// ✅ Good example: Default types and generic constraints
export declare class Socket<
  ListenEvents = DefaultEventMap,
  EmitEvents = ListenEvents,
> extends EventTarget {
  emit<K extends EventNames<EmitEvents>>(
    event: K,
    ...args: EventParams<EmitEvents, K>
  ): Promise<EmitEventReturnType<EmitEvents, K>>;
}
```

### 3. Interfaces vs Type Aliases

- **Interfaces**: For extensible structures and object types
- **Type Aliases**: For union types, function types, and complex type
  transformations

```ts
// ✅ Interface usage
export interface SocketReservedEvents {
  connect: () => void;
  disconnect: (reason: string, reconnect: boolean) => void;
  error: (error: Error) => void;
}

// ✅ Type alias usage
export type DefaultEventMap = Record<string, (...args: unknown[]) => unknown>;
export type EventNames<T> = keyof T extends string ? keyof T : never;
```

## Code Structure and Design Patterns

### 1. Pure Function Priority

- **Stateless Functions**: Prefer pure functions without side effects
- **Minimal Classes**: Use classes sparingly, implement with functions when
  possible
- **Tree-shaking Ready**: Individual exports for bundle size optimization

```typescript
// ✅ Good example: Pure Function
export const encodePacket = (packet: Packet): string | Uint8Array => {
  // Stateless implementation
};

export const decodePacket = (data: string | Uint8Array): Packet => {
  // Stateless implementation
};

// ❌ Avoid: Stateful class
class Parser {
  private state: any;
  encode(packet: Packet) {/* stateful implementation */}
}
```

### 2. Web API First

- **Native API Usage**: Prioritize browser native APIs
- **Avoid Polyfills**: Minimize external library dependencies
- **Deno Standard Library**: Prefer @std/* over custom implementations

```typescript
// ✅ Good example: Native API usage
export const compress = async (
  data: Uint8Array,
  format: "gzip" | "deflate",
): Promise<Uint8Array> => {
  const stream = new CompressionStream(format);
  // Use native CompressionStream
};

// ✅ Deno standard library usage
import { concat } from "@std/bytes";

// ❌ Avoid: External library dependency
```

## Documentation Conventions

### 1. JSDoc Comments

- **English Documentation**: Write all documentation in English
- **Detailed Descriptions**: Clearly describe function purpose, parameters, and
  return values
- **Usage Examples**: Include examples for complex APIs

````typescript
/**
 * Emit an event to the server with type-safe parameters and return type inference
 *
 * @param event - Event name from the EmitEvents type map
 * @param args - Event arguments matching the event signature
 * @returns Promise that resolves with acknowledgment data inferred from event map
 *
 * @example
 * ```typescript
 * interface Events {
 *   message: (text: string) => void;
 *   join: (room: string) => Promise<{ success: boolean }>;
 * }
 *
 * const socket: Socket<Events, Events> = ...;
 * const result = await socket.emit('join', 'room1');
 * // result is typed as { success: boolean }
 * ```
 */
emit<K extends EventNames<EmitEvents>>(
  event: K,
  ...args: EventParams<EmitEvents, K>
): Promise<EmitEventReturnType<EmitEvents, K>>;
````

### 2. Code Comments

- **Design Intent**: Explain the reasoning behind complex type transformations
- **Constraint Background**: Document why specific constraints are needed
- **Reference Links**: Include links to specifications or RFCs

```typescript
/**
 * Default event map - uses type alias instead of interface constraint
 * to avoid issues with extends EventMap pattern that requires index signatures
 * in implementing interfaces. This approach provides flexibility while
 * maintaining type safety.
 */
export type DefaultEventMap = Record<string, (...args: unknown[]) => unknown>;

/**
 * Maps function parameters to CustomEvent detail type.
 * This transformation allows EventTarget compatibility while preserving
 * Socket.IO-style type safety for event handlers.
 *
 * - P extends [] → CustomEvent<void> for parameterless events
 * - P extends [infer U] → CustomEvent<U> for single parameter events
 * - Otherwise → CustomEvent<P> for tuple parameters
 */
export type TypedEventListener<T, K extends EventNames<T>> = T[K] extends // deno-lint-ignore no-explicit-any - TypeScript requires any for function inference
(...args: infer P) => any ? P extends [] ? (event: CustomEvent<void>) => void
  : P extends [infer U] ? (event: CustomEvent<U>) => void
  : (event: CustomEvent<P>) => void
  : never;
```

## File Organization and Naming

### 1. File Naming

- **kebab-case**: Use lowercase and hyphens for file names
- **Clear Purpose**: File names should indicate their contents
- **Type Definition Separation**: Place type definitions in dedicated
  directories

```
src/
├── socket-events.ts      # Event-related types (optional split)
├── transport.ts          # Transport-related types
└── protocol.ts           # Protocol-related types

examples/
├── type-safety-example.ts    # Type safety demonstrations
├── practical-example.ts      # Practical usage examples
└── migration-example.ts      # Migration examples

knowledge/
├── development-plan.md       # Development plan
├── api-mapping.md           # API compatibility mapping
└── coding-conventions.md    # This file
```

### 2. Variable and Function Naming

- **camelCase**: Variables and function names
- **PascalCase**: Types, interfaces, and class names
- **SCREAMING_SNAKE_CASE**: Constants and enum values
- **Descriptive Names**: Prefer clarity over brevity

```typescript
// ✅ Good examples
export enum SocketState {
  DISCONNECTED = "disconnected",
  CONNECTING = "connecting",
  CONNECTED = "connected",
}

export interface ClientToServerEvents {
  sendMessage: (content: string, roomId: string) => void;
  joinRoom: (roomId: string) => Promise<JoinRoomResponse>;
}

const reconnectionDelay = 1000;
const maxReconnectionAttempts = 5;

// ❌ Avoid
const reconnDelay = 1000;
const maxReconnAttempts = 5;
```

## Error Handling

### 1. Type-Safe Error Handling

- **Error Extension**: Define custom error types
- **Clear Error Classification**: Represent error types with TypeScript types
- **Promise Rejection**: Reject with appropriate error types

```typescript
// ✅ Error type definition
export class SocketConnectionError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly originalError?: Error,
  ) {
    super(message);
    this.name = "SocketConnectionError";
  }
}

// ✅ Type-safe error handling
export const connect = async (url: string): Promise<Socket> => {
  try {
    const webSocket = new WebSocket(url);
    return createSocket(webSocket);
  } catch (error) {
    throw new SocketConnectionError(
      `Failed to connect to ${url}`,
      "CONNECTION_FAILED",
      error instanceof Error ? error : new Error(String(error)),
    );
  }
};
```

## Testing Conventions

### 1. Deno Testing

- **deno test**: Use standard test runner
- **Type Safety**: Maintain type safety in tests
- **Mocking**: Test with WebSocket mocks

```ts ignore
// test/socket.test.ts
import { assertEquals } from "@std/assert/equals";
import { createSocket } from "../mod.ts";

Deno.test("Socket type safety", async () => {
  interface TestEvents {
    ping: () => Promise<string>;
  }

  const mockWebSocket = new MockWebSocket();
  const socket: Socket<TestEvents, TestEvents> = createSocket(mockWebSocket);

  // Type safety test
  const result = await socket.emit("ping");
  assertEquals(typeof result, "string");
});
```

## Performance Considerations

### 1. Bundle Size Optimization

- **Tree-shaking Ready**: Individual exports
- **Side Effect Avoidance**: Pure annotations
- **Minimal Dependencies**: Restrict external library usage

```ts ignore
// ✅ Tree-shaking ready exports
// export { Socket } from "./socket.ts";
// export { connect, createSocket } from "./factory.ts";
// export { decodePacket, encodePacket } from "./protocol.ts";
// export type { Packet, SocketOptions } from "./types.ts";

// ✅ Pure function annotation (for bundlers)
/*#__PURE__*/ export const createPacket = (
  type: PacketType,
  data?: unknown,
): Packet => ({
  type,
  data,
});
```

## Type System Design Guidelines

### 1. Type Inference Maximization

- **Return Type Inference**: Avoid explicit return types, leverage inference
- **Generic Inference**: Infer type parameters from arguments
- **Conditional Types**: Use conditional types for complex type transformations

```ts ignore
// ✅ Type inference leveraged design
export type EmitEventReturnType<T, K extends EventNames<T>> = T[K] extends
  (...args: any[]) => infer R ? R extends void ? void : Awaited<R>
  : never;

// Type is automatically inferred during usage
const result = await socket.emit("join_room", "room123");
// result type is automatically inferred as Promise<{ success: boolean; message: string }>
```

### 2. Error Type Safety

- **Union Types**: Explicitly define possible error types
- **Tagged Unions**: Use discriminated unions for error classification
- **Result Type Pattern**: Improve error handling type safety

```ts ignore
// ✅ Tagged union type for error classification
export type ConnectionResult =
  | { success: true; socket: Socket }
  | {
    success: false;
    error: ConnectionError;
    code: "TIMEOUT" | "NETWORK_ERROR" | "INVALID_URL";
  };

export const connectWithResult = async (
  url: string,
): Promise<ConnectionResult> => {
  try {
    const socket = await connect(url);
    return { success: true, socket };
  } catch (error) {
    return {
      success: false,
      error: error as ConnectionError,
      code: determineErrorCode(error),
    };
  }
};
```

## Version Control and Release

### 1. Semantic Versioning

- **Major**: Breaking changes
- **Minor**: New features (backward compatible)
- **Patch**: Bug fixes

### 2. Changelog

- **CHANGELOG.md**: Clear change history
- **Type Change Impact**: Document impact of type changes on users
- **Migration Guide**: Provide migration instructions for breaking changes

## Quality Assurance

### 1. Static Analysis

```bash
# All-in-one
deno task fix
```

### 2. Continuous Integration

- **GitHub Actions**: Automatic checks on pull requests
- **Type Safety Verification**: Type checking for examples
- **Bundle Size Monitoring**: Detect size increases

Following these conventions will ensure consistent, maintainable, and type-safe
Socket.IO Light Client development.
