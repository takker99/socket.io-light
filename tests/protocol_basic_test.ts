import { assert, assertEquals, assertThrows } from "@std/assert";
import {
  deserialize,
  getFeatures,
  isVersionSupported,
  PROTOCOL_VERSION,
  type SerializationFormat,
  serialize,
  validatePacket,
} from "../src/protocol.ts";
import { PacketType } from "../src/types.ts";

// Focused unit tests for currently implemented protocol helper stubs.
// Derived conceptually from upstream socket.io-parser & client protocol tests
// (packages/socket.io-parser/test & packages/socket.io-client/test) while
// remaining JSON-only and minimal for Phase 2.5 scaffold.

Deno.test("protocol helpers basic behavior", async (t) => {
  await t.step("version support true for current", () => {
    assert(isVersionSupported(PROTOCOL_VERSION));
  });

  await t.step("version support false for future", () => {
    assertEquals(isVersionSupported(PROTOCOL_VERSION + 1), false);
  });

  await t.step("feature flags shape", () => {
    const f = getFeatures(PROTOCOL_VERSION);
    // All current flags expected true in stub implementation
    assertEquals(f.binaryEvents, true);
    assertEquals(f.compression, true);
    assertEquals(f.acknowledgments, true);
    assertEquals(f.namespaces, true);
  });

  await t.step("serialize/deserialize json round trip", () => {
    const original = { a: 1, b: ["x", { y: true }] };
    const bytes = serialize(original, "json");
    const decoded = deserialize(bytes, "json");
    assertEquals(decoded, original);
  });

  await t.step("serialize unsupported format throws", () => {
    const fmt: SerializationFormat = "msgpack"; // runtime stub not implemented
    assertThrows(() => serialize({ a: 1 }, fmt));
  });

  await t.step("deserialize unsupported format throws", () => {
    const fmt: SerializationFormat = "cbor"; // runtime stub not implemented
    const bytes = new Uint8Array([0]);
    assertThrows(() => deserialize(bytes, fmt));
  });

  await t.step("validatePacket success minimal", () => {
    const ok = validatePacket({ type: PacketType.EVENT });
    assertEquals(ok.valid, true);
  });

  await t.step("validatePacket failure missing type", () => {
    const bad = validatePacket({});
    assertEquals(bad.valid, false);
  });

  await t.step("validatePacket failure wrong type shape", () => {
    const bad = validatePacket({ type: "2" }); // string not number
    assertEquals(bad.valid, false);
  });
});
