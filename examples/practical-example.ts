/**
 * Practical Type Safety Example for Socket.IO Light Client
 *
 * Demonstrates how the type system works in practice.
 */

import type { createSocket } from "@takker/socket.io-light";

/** client-to-server events */
interface ClientToServerEvents {
  ping: () => Promise<"pong">;
  sendMessage: (
    message: string,
    room: string,
  ) => Promise<{ id: string; timestamp: number }>;
  requestData: (type: "users" | "rooms") => Promise<string[]>;
}

/** Define server-to-client events */
interface ServerToClientEvents {
  messageReceived: (id: string, content: string, author: string) => void;
  userJoined: (username: string) => void;
  systemAlert: (message: string) => void;
}

// Create type-safe socket
declare const socket: ReturnType<
  typeof createSocket<ServerToClientEvents, ClientToServerEvents>
>;

// Example usage demonstrating type safety
async function example() {
  // ✅ Type-safe emit with return type inference
  const pongResponse = await socket.emit("ping");
  console.log("Received:", pongResponse);

  const messageResponse = await socket.emit("sendMessage", "Hello!", "general");
  // messageResponse is typed as { id: string; timestamp: number }
  console.log("Message sent with ID:", messageResponse.id);

  const users = await socket.emit("requestData", "users");
  // users is typed as string[]
  console.log("Current users:", users.join(", "));

  // ✅ Type-safe event listeners
  socket.addEventListener("messageReceived", (event) => {
    // TypedEventListener ensures proper typing here
    // In practice, we would implement the type system to make this work automatically
    console.log("New message received", event.detail);
  });

  socket.addEventListener("userJoined", (event) => {
    console.log("User joined:", event.detail);
  });

  // ✅ Fallback to standard EventTarget behavior
  socket.addEventListener("custom-event", (event) => {
    console.log("Custom event:", event);
  });
}

// Compilation tests (these would cause TypeScript errors if uncommented):

// @ts-expect-error number not assignable to string
await socket.emit("sendMessage", 123, "room");

// @ts-expect-error Expected 2 arguments, got 1
await socket.emit("sendMessage", "hello");

// @ts-expect-error nonExistentEvent not in ClientToServerEvents
await socket.emit("nonExistentEvent");

// @ts-expect-error 'pong' not assignable to number
const _result: number = await socket.emit("ping");

export { example };
