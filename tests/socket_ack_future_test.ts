import { assertEquals } from "@std/assert";
import { createSocket } from "../src/socket.ts";
import { MockWebSocket } from "../src/testing/mocks.ts";

// Future acknowledgement handling test (skipped for now).
Deno.test({
  name: "ack: emit resolves with server response",
  fn: async () => {
    const ws = new MockWebSocket("ws://ack");
    const socket = createSocket(ws as unknown as WebSocket);
    ws._open();
    await socket.connect();
    const promise = socket.emit("ping", 1); // expect ack value later
    // simulate server ack frame injection: find pending id (implementation uses incremental ids starting at 1)
    ws._message(JSON.stringify({ type: 3, id: 1, data: "pong" }));
    const value = await promise;
    assertEquals(value, "pong");
  },
});
