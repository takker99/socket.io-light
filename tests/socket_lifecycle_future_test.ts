import { assertEquals } from "@std/assert";
import { createSocket } from "../src/socket.ts";
import { SocketState } from "../src/types.ts";
import { MockWebSocket } from "../src/testing/mocks.ts";

// Future lifecycle integration test (skipped until runtime implemented).
Deno.test({
  name: "lifecycle: connect -> message -> disconnect",
  fn: async (t) => {
    const ws = new MockWebSocket("ws://test");
    const socket = createSocket(ws as unknown as WebSocket); // will be real impl

    await t.step("initial state", () => {
      assertEquals(socket.state, SocketState.DISCONNECTED);
    });

    await t.step("connect transitions to CONNECTED", async () => {
      const p = socket.connect();
      ws._open();
      await p;
      assertEquals(socket.state, SocketState.CONNECTED);
    });

    await t.step("incoming event dispatch", () => {
      let received: unknown = undefined;
      socket.addEventListener("test", (e: Event) => {
        received = (e as CustomEvent).detail;
      });
      // simulate server EVENT packet
      ws._message(
        JSON.stringify({ type: 2, data: { event: "test", args: [123] } }),
      );
      assertEquals(received, 123);
    });

    await t.step("disconnect", async () => {
      await socket.disconnect();
      assertEquals(socket.state, SocketState.DISCONNECTED);
    });
  },
});
