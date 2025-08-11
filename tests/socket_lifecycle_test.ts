// import { assertEquals } from "jsr:@std/assert"; // 実装時に使用予定
// import { createSocket } from "../src/socket.ts"; // 実装時に使用予定
// import { SocketState } from "../src/types.ts"; // 実装時に使用予定

// Runtime not implemented yet; createSocket currently throws.
// This file is a TDD skeleton for future lifecycle behavior (ignored for now).

Deno.test({
  name: "socket lifecycle (skeleton)",
  ignore: true, // Phase2 実装前は無視
  fn: async (t) => {
    await t.step("initial state is DISCONNECTED", () => {
      // const ws = new WebSocket("ws://example.test"); (モック化予定)
      // const socket = createSocket(ws);
      // assertEquals(socket.state, SocketState.DISCONNECTED);
    });

    await t.step("connect -> CONNECTED", async () => {
      // await socket.connect();
      // assertEquals(socket.state, SocketState.CONNECTED);
    });

    await t.step("disconnect changes state", async () => {
      // await socket.disconnect();
      // assertEquals(socket.state, SocketState.DISCONNECTED);
    });
  },
});
