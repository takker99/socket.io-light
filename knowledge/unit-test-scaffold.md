# Phase 2.5: Unit Test Scaffold (Current Interim Phase)

This lightweight interim phase was introduced before starting the full runtime
implementation to establish a forward-looking unit test scaffold (TDD-first).

## Goals

- Capture minimal passing tests for existing placeholder logic (parser JSON
  round‑trip, constants, type-level checks)
- Stub future feature test suites as `ignored` so they live close to the code
  and guide implementation order
- Introduce deterministic test doubles (MockWebSocket) for lifecycle &
  reconnection logic
- Identify required protocol & validation function signatures early (added
  runtime stubs)

## Upstream Test Case References

All current and future test cases are derived or distilled from the official
Socket.IO monorepo packages directory:

<https://github.com/socketio/socket.io/tree/main/packages>

Primary source packages consulted:

- `socket.io-parser` (packet encode/decode, attachments, validation)
- `engine.io-parser` (framing inspiration, though polling removed here)
- `socket.io-client` (compression option semantics, ack behavior, reconnection
  patterns)
- `socket.io` (server-side packet/error scenarios used to anticipate client
  validation)

Adaptation policy:

1. Copy only the semantic intent (not verbatim code) to keep this project
   lightweight.
2. Drop polling / HTTP fallback related cases (WebSocket-only scope).
3. Mark unimplemented behaviors as `ignore: true` tests to drive TDD.
4. Replace callback-style ack tests with Promise-based equivalents.
5. Rephrase binary / attachment tests to match eventual WebSocket-only framing.

When adding a new test, include a brief comment citing the upstream file (path +
line range if useful) for traceability.

## Implemented Test Files (Passing)

- `tests/protocol_version_test.ts` – guards protocol constant regressions
- `tests/parser_test.ts` – basic encode/decode (JSON placeholder) + invalid JSON
  error expectation
- `tests/compression_test.ts` – validates default compression option values
- `tests/socket_types_test.ts` – type-level structural guarantees

## Future Tests (Ignored for Now)

- `tests/socket_lifecycle_future_test.ts` – connect/open/message/disconnect
  sequence
- `tests/socket_ack_future_test.ts` – Promise-based ack resolution flow
- `tests/socket_reconnect_future_test.ts` – autoReconnect attempt limits &
  timing
- `tests/protocol_validation_future_test.ts` – packet shape validation & version
  gating
- (Skeleton) `tests/socket_lifecycle_test.ts` – earlier placeholder kept for
  continuity

## New Test Utilities

- `src/testing/mocks.ts` – `MockWebSocket` capturing sent frames and simulating
  events (`_open`, `_message`, `_error`) without real network I/O

## Protocol API Stubs Added

- `validatePacket(packet): ProtocolValidationResult`
- `isVersionSupported(version): boolean`
- `getFeatures(version): ProtocolFeatures`
- `serialize(data, format)` / `deserialize(data, format)` (placeholders)

## Rationale

- Enables parallelization (another contributor/LLM can implement runtime while
  tests already define expected behavior)
- Reduces risk of spec drift by codifying intended semantics early
- Provides concrete TODO targets: each ignored test becomes actionable when
  corresponding implementation lands

## Next Steps to Exit Phase 2.5

1. Implement real protocol framing (replace JSON packet encoding) → unignore
   parser-related enhancements
2. Implement Socket lifecycle state machine & event dispatch → unignore
   lifecycle test
3. Add ack id generation + response correlation → unignore ack test
4. Add reconnection strategy (delays/backoff) → unignore reconnection test
5. Implement `validatePacket` logic (structural + attachments) → unignore
   protocol validation test
6. (Optional) Replace mocks with integration tests against a minimal in-memory
   server

## Coverage Strategy (Planned)

- Unit: parser, protocol validation, socket state transitions, reconnection
  scheduler, ack manager
- Property-based (optional future): fuzz malformed packets for validation
  hardening
- Performance micro-benchmarks: encode/decode & large payload compression
  (Phase 3)

## Tracking Distinctions

- **Phase 2** = core runtime implementation
- **Phase 2.5** = test scaffolding assembled before runtime to drive TDD

## Exit Criteria

- All currently ignored tests either implemented or refined with clearer
  assertions
- No placeholder tests referencing unplanned APIs
