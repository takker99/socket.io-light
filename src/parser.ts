/**
 * Minimal placeholder protocol parser.
 *
 * The production implementation will follow official Socket.IO & Engine.IO
 * framing (including binary attachments and proper validation). For now we
 * serialize the entire packet structure as JSON for early type integration.
 */

import type { Packet } from "./types.ts";

/**
 * Encode a logical packet into a transport payload.
 *
 * Currently JSON-only; returns a string for readability. Future versions may
 * return Uint8Array when binary attachments or alternative formats are used.
 */
export const encodePacket = (packet: Packet): string | Uint8Array => {
  return JSON.stringify(packet);
};

/**
 * Decode a transport payload back into a logical packet structure.
 *
 * Performs a naive JSON parse without schema validation (to be added). Accepts
 * either a string or UTF-8 encoded Uint8Array.
 */
export const decodePacket = (data: string | Uint8Array): Packet => {
  const text = typeof data === "string" ? data : new TextDecoder().decode(data);
  return JSON.parse(text) as Packet; // TODO: validation & error mapping
};
