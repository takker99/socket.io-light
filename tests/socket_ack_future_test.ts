import { assertEquals } from "@std/assert";
import { createSocket } from "../src/socket.ts";
import { MockWebSocket } from "../src/testing/mocks.ts";

// Future acknowledgement handling test (skipped for now).
Deno.test({
  name: "ack: emit resolves with server response",
  ignore: true,
  fn: async () => {
    const ws = new MockWebSocket("ws://ack");
    const socket = createSocket(ws as unknown as WebSocket);
    ws._open();
    await socket.connect();
    const promise = socket.emit("ping", 1); // expect ack value later
    // simulate server ack frame injection
    // ws._message('43[0,"pong"]');
    const value = await promise;
    assertEquals(value, "pong");
  },
});
