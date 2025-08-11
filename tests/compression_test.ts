import { assertEquals } from "@std/assert";
import { type CompressionOptions, DEFAULT_OPTIONS } from "../src/types.ts";

// Inspired by upstream client compression tests (socket.io-client/test/socket.ts).
// Feature API (per-packet opt-out) not implemented yet; we assert default option values.

Deno.test("compression default options", () => {
  const c: CompressionOptions = DEFAULT_OPTIONS.compression;
  assertEquals(c.enabled, true);
  assertEquals(c.format, "gzip");
  assertEquals(c.threshold, 1024);
});
