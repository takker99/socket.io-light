/**
 * Type Safety Example for Socket.IO Light Client
 *
 * This example demonstrates the enhanced type safety features.
 */

import type { Socket } from "@takker/socket.io-light";

/** client-to-server events */
interface ClientToServerEvents {
  hello: (name: string) => void;
  message: (text: string, room: string) => void;
  join_room: (roomId: string) => Promise<{ success: boolean; message: string }>;
  send_file: (data: Uint8Array, filename: string) => string; // returns file ID
}

/**  server-to-client events */
interface ServerToClientEvents {
  welcome: (message: string) => void;
  notification: (
    data: { type: "info" | "warning" | "error"; content: string },
  ) => void;
  user_joined: (username: string, room: string) => void;
  file_received: (fileId: string, originalName: string) => void;
}

// Create type-safe socket
declare const socket: Socket<ServerToClientEvents, ClientToServerEvents>;

// ✅ Type-safe event listeners
socket.addEventListener("welcome", (event) => {
  // event.detail is strongly typed as string
  console.log("Welcome message:", event.detail);
});

socket.addEventListener("notification", (event) => {
  // event.detail is strongly typed as { type: 'info' | 'warning' | 'error'; content: string }
  const { type, content } = event.detail;
  console.log(`${type.toUpperCase()}: ${content}`);
});

socket.addEventListener("user_joined", (event) => {
  // event.detail is strongly typed as [string, string] (username, room)
  const [username, room] = event.detail;
  console.log(`${username} joined ${room}`);
});

// ✅ Type-safe event emission with return type inference
async function demonstrateEmit() {
  // Simple emit without return value
  await socket.emit("hello", "World"); // ✅ Type-checked: name must be string

  // Complex emit with multiple parameters
  await socket.emit("message", "Hello everyone!", "general"); // ✅ Type-checked: text and room must be strings

  // Emit with Promise return type inference
  const joinResult = await socket.emit("join_room", "room123");
  // joinResult is inferred as { success: boolean; message: string }
  if (joinResult.success) {
    console.log(
      "Successfully joined room:",
      joinResult.message,
    );
  }

  // Emit with file upload and return type
  const fileData = new Uint8Array([1, 2, 3, 4, 5]);
  const fileId = await socket.emit("send_file", fileData, "document.pdf");
  // fileId is inferred as string
  console.log("File uploaded with ID:", fileId);
}

// ❌ Type errors (these would fail at compile time):
socket.addEventListener("welcome", (event) => {
  // @ts-expect-error Property 'unknownProp' does not exist on type 'string'
  console.log(event.detail.unknownProp);
});

// @ts-expect-error Expected 2 arguments, but got 1
await socket.emit("hello");
// @ts-expect-error Argument of type 'number' is not assignable to parameter of type 'string'
await socket.emit("hello", 123);
// @ts-expect-error Argument of type '"unknown_event"' is not assignable to parameter
await socket.emit("unknown_event", "data");

// ✅ Graceful fallback to native EventTarget methods
socket.addEventListener("custom-dynamic-event", (event) => {
  // Falls back to generic Event type
  console.log("Dynamic event:", event);
});

// ✅ Works with reserved events too
socket.addEventListener("connect", (event) => {
  // event.detail is void for connect event
  console.log("Connected to server", event.detail);
});

socket.addEventListener("disconnect", (event) => {
  // event.detail is [string, boolean] for disconnect event
  const [reason, willReconnect] = event.detail;
  console.log(`Disconnected: ${reason}, will reconnect: ${willReconnect}`);
});

socket.addEventListener("error", (event) => {
  // event.detail is Error for error event
  console.error("Socket error:", event.detail.message);
});

export { demonstrateEmit };
