import { assert, assertEquals } from "@std/assert";
import { isVersionSupported, validatePacket } from "../src/protocol.ts";

// Protocol validation behavior (will rely on real implementation later).
Deno.test({
  name: "protocol: validation & version support",
  ignore: true,
  fn: async (t) => {
    await t.step("version supported", () => {
      assert(isVersionSupported(5));
    });
    await t.step("packet validate success", () => {
      const result = validatePacket({ type: 2, data: ["evt"], namespace: "/" });
      assert(result.valid);
    });
    await t.step("packet validate failure", () => {
      const result = validatePacket({});
      assertEquals(result.valid, false);
    });
  },
});
