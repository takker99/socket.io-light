import type { IsExact } from "@std/testing/types";
import { assertType } from "@std/testing/types";
import {
  DEFAULT_OPTIONS,
  type Packet,
  PacketType,
  type SocketOptions,
} from "../src/types.ts";

// Type-level guarantees: ensure exported types maintain expected structure.

Deno.test("types: Packet shape", () => {
  const p: Packet = {
    type: PacketType.EVENT,
    namespace: "/",
    data: ["x"],
    id: 1,
  };
  assertType<IsExact<typeof p.type, PacketType>>(true);
});

Deno.test("types: DEFAULT_OPTIONS satisfies SocketOptions", () => {
  const opts: SocketOptions = DEFAULT_OPTIONS; // 構造互換性
  assertType<IsExact<typeof opts.namespace, string>>(true);
});
