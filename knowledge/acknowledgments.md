# Acknowledgments Design

This document defines the acknowledgment (ack) mechanism for Socket.IO Light.

## Goals

- Promise-based API for `socket.emit()`
- Type-safe return values inferred from event map
- Timeout & error propagation
- Alignment with Socket.IO protocol (EVENT + ACK packets)

## Packet Flow

1. Client `emit(event, ...args)`
2. Encode EVENT packet with incrementing `id` when ack expected (i.e. return
   type not void)
3. Store pending promise resolver in `pendingAcks` map keyed by `id`
4. Server responds with ACK packet `{ type: ACK, id, data }`
5. Client matches id, resolves promise with decoded data (single value or tuple)
6. Timeout triggers rejection with `TimeoutError`

## Ack Identification

- If the TypeScript signature return type of event handler is `void`, no ack is
  expected → send EVENT packet without id
- Otherwise include `id`

## Timeout

- Derived from `options.timeout` (same as connection attempt) or future
  dedicated `ackTimeout` (TBD)

## Promise Resolution Rules

| Server Data Shape | Promise Resolution |
| ----------------- | ------------------ |
| `[]`              | `undefined`        |
| `[value]`         | `value`            |
| `[v1, v2, ...]`   | tuple as-is        |

## Error Handling

- Malformed ACK (unknown id) → ignore
- ACK after timeout → ignored (promise already rejected)
- Protocol error (e.g. unexpected packet type) → emit `error` event with
  `ProtocolError`

## Future Extensions

- Ack cancellation (AbortSignal)
- Custom per-emit timeout
