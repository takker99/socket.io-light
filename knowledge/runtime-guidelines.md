# Runtime Guidelines (Socket.IO Alignment)

Stable operational rules for reconnection, event naming, and acknowledgment
(ACK) id handling. These are intentionally separate from implementation phase
docs so they remain a durable reference. Socket.IO semantics are mirrored where
practical while honoring this project's minimal / Web API focus.

## 1. Reconnection Backoff Strategy

Goal: Smooth network recovery without thundering herds, similar spirit to
`socket.io-client` exponential backoff.

Recommended formula (attempt starts at 1):

```
rawDelay = baseDelay * 2^(attempt - 1)
capped   = min(rawDelay, maxDelay)
// Full jitter (avoids synchronized retries)
finalDelay = random(capped * (1 - jitter), capped * (1 + jitter))
```

Parameters:

- baseDelay: initial (e.g. 1000 ms; mirrors `reconnectionDelay`)
- maxDelay: cap (e.g. 15000 ms; mirrors `reconnectionDelayMax` concept without
  legacy naming)
- jitter: 0.25 (25% spread) default
- attempt: 1-based counter reset after a successful connect

Deterministic pseudo‑implementation:

```ts
interface BackoffConfig {
  baseDelay: number;
  maxDelay: number;
  jitter: number;
  attempt: number;
  rng?: () => number;
}
export function computeBackoff(c: BackoffConfig): number {
  const raw = c.baseDelay * 2 ** (c.attempt - 1);
  const capped = Math.min(raw, c.maxDelay);
  const r = c.rng?.() ?? Math.random(); // [0,1)
  const low = capped * (1 - c.jitter);
  const high = capped * (1 + c.jitter);
  return low + (high - low) * r;
}
```

Guidelines:

- Always schedule next attempt with computed delay; cancel timer on manual
  disconnect.
- Reset `attempt` to 1 on any successful full connection handshake.
- Expose attempt count via reserved event (e.g. `reconnect`) without leaking
  random delay value.
- If maximum attempts exceeded, emit `reconnect_failed` then stop.

## 2. Event Naming Guidelines

Objectives: Consistency, readability, interoperability with Socket.IO
conventions.

Reserved events (fixed spelling, lowercase snake case):

- `connect`
- `disconnect`
- `error` (generic client-side error surface)
- `reconnect` (before each retry, detail: attempt number)
- `reconnect_failed` (after exhausting attempts)
- `connect_error` (namespace / handshake failure; aligns with Socket.IO)

User events:

- Prefer lowercase snake case: `join_room`, `user_message`, `room_stats`.
- Use single word when obvious: `ping`, `ready`.
- Avoid camelCase (`joinRoom`) and hyphenated names (`join-room`) to keep JSON
  keys uniform and ease typing.
- For extensible payloads, send a single object argument: `user_message` →
  `{ id, text, ts }`.
- Parameter mapping to `CustomEvent.detail` follows generic rules in `types.ts`
  (0 args → void, 1 arg → value, 2+ args → tuple).

Collision avoidance:

- Do not redefine or shadow reserved event names with custom semantics.
- If adding new reserved events, document them in `types.ts` and append here.

## 3. ACK ID Allocation & Collision Avoidance

Purpose: Associate outbound emits with inbound acknowledgments without
ambiguity.

Allocation policy:

- Maintain a monotonic counter `nextAckId` (uint32 range) starting at 0.
- Before each emit expecting an ack, find the first id not currently in-flight.
- Wrap using modulo (e.g. `2**31`) to stay within safe integer range, skipping
  ids still in use.

Pseudo‑code:

```ts
let nextAckId = 0;
const INFLIGHT_LIMIT = 1024; // safeguard against memory growth
const inFlight = new Map<
  number,
  { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: number }
>();

function allocateAckId(): number {
  if (inFlight.size >= INFLIGHT_LIMIT) {
    throw new Error("INFLIGHT_ACK_LIMIT_REACHED");
  }
  let start = nextAckId;
  // Linear probe until free (acceptable because limit is bounded)
  while (inFlight.has(nextAckId)) {
    nextAckId = (nextAckId + 1) % 0x80000000; // 2^31
    if (nextAckId === start) throw new Error("ACK_ID_SPACE_EXHAUSTED");
  }
  const id = nextAckId;
  nextAckId = (nextAckId + 1) % 0x80000000;
  return id;
}
```

Timeout handling:

- Start per-ack timer using `SocketOptions.timeout` (or a dedicated `ackTimeout`
  if added later).
- On timeout: reject promise with `TimeoutError` and remove from map.
- On ack receipt: resolve + clear timer + delete entry. Unknown id → ignore
  (could be stale or duplicate).

Safety notes:

- Single-threaded JS avoids concurrent increments; reentrancy (nested emit
  calls) still safe via linear probe.
- Keep `INFLIGHT_LIMIT` conservative; tune alongside memory profiling.

## 4. Integration Points

Implementation files referencing these rules:

- Reconnection logic: `socket.ts` (state machine) + possibly helper in
  `protocol.ts` or a new `backoff.ts` if it grows.
- Event naming & reserved events: `types.ts` (extend `SocketReservedEvents`).
- Ack id allocation & timers: `socket.ts` internal emit/ack path.

## 5. Change Process

If altering any rule here:

- Update this file first (single source of truth) then adjust referencing
  code/tests.
- Add / update tests demonstrating the modified behavior.
- Do NOT replicate full logic explanations inside `copilot-instructions.md`;
  keep that guide invariant.

---

Back to higher-level docs:

- Architecture & invariants: `../.github/copilot-instructions.md`
- Style & type conventions: `coding-conventions.md`
- Roadmap / phases: `development-plan.md`
