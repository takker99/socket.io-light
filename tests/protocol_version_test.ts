import { assertEquals } from "@std/assert";
import { ENGINE_IO_VERSION, PROTOCOL_VERSION } from "../src/protocol.ts";

// Minimal regression guard ensuring exported protocol version constants
// stay aligned with upstream specification (docs/socket.io-protocol/v5-current.md).

Deno.test("protocol versions", async (t) => {
  await t.step("socket.io protocol v5", () => {
    assertEquals(PROTOCOL_VERSION, 5);
  });
  await t.step("engine.io protocol v4", () => {
    assertEquals(ENGINE_IO_VERSION, 4);
  });
});
