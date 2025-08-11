import { assertEquals, assertThrows } from "@std/assert";
import { decodePacket, encodePacket } from "../src/parser.ts";
import { type Packet, PacketType } from "../src/types.ts";

// Derived from upstream parser tests (packages/socket.io-parser/test/parser.js).
// Current parser implementation uses naive JSON stringify/parse. These tests
// lock basic round‑trip semantics and shape until full protocol framing lands.

Deno.test("parser basic encode/decode", async (t) => {
  await t.step("encode/decode EVENT without id", () => {
    const packet: Packet = {
      type: PacketType.EVENT,
      namespace: "/",
      data: ["ev", 1],
    };
    const encoded = encodePacket(packet);
    const decoded = decodePacket(encoded);
    assertEquals(decoded, packet);
  });

  await t.step("encode/decode ACK with id", () => {
    const packet: Packet = {
      type: PacketType.ACK,
      namespace: "/room",
      id: 42,
      data: ["ok"],
    };
    const decoded = decodePacket(encodePacket(packet));
    assertEquals(decoded, packet);
  });

  await t.step(
    "decode invalid JSON throws (will map to ProtocolError later)",
    () => {
      assertThrows(() => decodePacket("{"));
    },
  );
});
