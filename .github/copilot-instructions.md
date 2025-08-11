# Socket.IO Light – AI Agent Guide

## Goal

Deliver a minimal, type‑safe, WebSocket‑only Socket.IO client using modern Web
APIs (no polling, no Node polyfills) while keeping the bundle target within
~20–25kb minified.

## Architecture Overview (Stable Contracts)

- `src/socket.ts` Typed facade over a native `WebSocket`; exposes EventTarget
  API and promise‑based `emit` with ack return typing.
- `src/transport.ts` WebSocket transport boundary (single transport, emits
  `open|close|error|message`).
- `src/parser.ts` Stateless encode/decode (currently JSON stub) – must remain
  pure.
- `src/protocol.ts` Protocol constants, feature flags, validation
  (`validatePacket`), (de)serialization stubs.
- `src/compression.ts` Pure compression helpers (wrap `CompressionStream` /
  `DecompressionStream` when available, feature‑gated by options).
- `src/errors.ts` Stable error taxonomy (`SocketError`, `ConnectionError`,
  `TimeoutError`, `ProtocolError`) with machine‑readable `code`.
- `src/types.ts` Core enums, option defaults (`DEFAULT_OPTIONS`), generic event
  typing rules, packet primitives.

## Core Patterns & Invariants

- EventTarget over EventEmitter – only `addEventListener/removeEventListener`
  (never `.on/.off`).
- Promise acks – `await socket.emit(name, ...args)` resolves with inferred ack
  payload (void if none).
- WebSocket injection – primary entry: `createSocket(existingWebSocket, opts)`;
  `connect(url, opts)` is a convenience factory.
- Pure functions – parser, compression, protocol helpers must be side‑effect
  free for tree‑shaking.
- Type mapping – listener function signature → `CustomEvent.detail` (0 args →
  void; 1 arg → value; 2+ → tuple).
- Errors – throw specific subclasses; never throw raw strings; prefer
  propagating `code`.
- Options – merge with `DEFAULT_OPTIONS` then freeze; do not mutate after
  creation.

## Knowledge Capture 3‑Layer Model (Invariant)

See `knowledge/knowledge-process.md` for full workflow & formats. High‑level
immutable intent (with explicit aggressive Layer1 capture):

- Layer 1: Ephemeral Graph (DRAFT) – capture EVERYTHING remotely useful: micro
  facts, heuristics, workflow tips (e.g. "run deno task fix before PR", "JSDoc
  block must sit directly above method"), partial questions, competing
  hypotheses. Do not filter for granularity or taxonomy; non byte‑identical
  duplication is encouraged as a salience signal. Items age after 7 days for
  promotion review.
- Layer 2: Stable Knowledge – curated Markdown in `knowledge/`
  (runtime-guidelines, development-plan, api-mapping, etc.) produced via
  promotion; conflicts resolved by diffing latest STABLE rule vs graph deltas.
- Layer 3: Invariant Guide – this file; only timeless constraints &
  architectural contracts. Promotion Trigger: at minimum before opening a PR;
  may be manually invoked; during promotion verify whether any fact cannot map
  to existing `EntityType` (if gap, extend taxonomy first). Do NOT suppress
  Layer1 capture here; volatile process steps still live in
  `knowledge/knowledge-process.md`.

## Testing & Tooling (Stable Workflow)

Use Deno tasks (see `deno.json`):

- `deno task test` run unit + doc tests.
- `deno task check` format + lint + type + tests + publish dry‑run.
- `deno task fix` auto format/lint then same validations.
- `deno task coverage` generate coverage report.
- `deno task doc` JSDoc HTML docs.
- Add tests in `tests/`; prefer mock WebSocket helpers (future `src/testing/` or
  `tests/testing`) rather than network calls.

## DO

- Use existing error classes for user‑facing failures.
- Keep new utilities small, pure, individually exported.
- Preserve type inference for `emit` and event listeners; update generics if
  adding reserved events.
- Maintain binary / compression features behind capability & option checks.
- Run `deno task check` before committing.

## DO NOT

- Add polling, Node shims, or external compression libs.
- Introduce callback‑style acks or event emitter alias methods.
- Mutate shared option objects post‑freeze.
- Add global side effects or singletons.
- Slip in implicit any / loosened typing without justification.

## Extension Guidelines

When adding protocol features: implement pure encode/decode helpers in
`protocol.ts`, integrate via `parser.ts`, validate with `validatePacket`,
surface errors using `ProtocolError`. When adding a reserved event, extend the
reserved event map in `types.ts` and keep backward compatibility.

## Dynamic / Evolving Details

Current implementation phase, reconnection/backoff formulas, unimplemented
hotspots, and roadmap are intentionally not duplicated here—see:

- `knowledge/development-plan.md`
- `knowledge/api-mapping.md` These documents are the single source of truth for
  evolving status.

## Questions / Ambiguities

If protocol framing, ack sequencing, reconnection strategy, or mock transport
strategy is unclear, consult the knowledge docs above and then raise a focused
update to them (not this invariant guide).
