import { assertEquals } from "@std/assert";
import { createSocket } from "../src/socket.ts";
import { MockWebSocket } from "../src/testing/mocks.ts";

// Future reconnection logic test (skipped until implemented).
Deno.test({
  name: "reconnect: attempts and final failure",
  ignore: true,
  fn: () => {
    const ws = new MockWebSocket("ws://reconnect");
    const socket = createSocket(ws as unknown as WebSocket, {
      autoReconnect: true,
      maxReconnectionAttempts: 2,
      reconnectionDelay: 10,
    });
    // simulate failed opens & final failure
    // placeholder: assertions on emitted events once implemented
    assertEquals(socket.options.autoReconnect, true);
    assertEquals(socket.options.maxReconnectionAttempts, 2);
    assertEquals(socket.options.reconnectionDelay, 10);
  },
});
