/**
 * Lightweight WebSocket mock for unit tests.
 * Simulates the subset of the browser WebSocket API required by the client
 * without performing real network I/O.
 */
export interface MockWebSocketEventMap {
  open: Event;
  message: MessageEvent;
  error: Event;
  close: CloseEvent;
}

type Listener = (evt: Event) => void;

export class MockWebSocket implements Partial<WebSocket> {
  // --- WebSocket interface fields --- //
  readyState: number = WebSocket.CONNECTING;
  binaryType: BinaryType = "arraybuffer";
  bufferedAmount = 0;
  extensions = "";
  protocol = "";
  url: string;
  onopen: ((this: WebSocket, ev: Event) => unknown) | null = null;
  onclose: ((this: WebSocket, ev: CloseEvent) => unknown) | null = null;
  onerror: ((this: WebSocket, ev: Event) => unknown) | null = null;
  onmessage: ((this: WebSocket, ev: MessageEvent) => unknown) | null = null;

  private listeners: Record<string, Set<Listener>> = {};
  sent: unknown[] = [];
  closed = false;

  constructor(url: string) {
    this.url = url;
  }

  send(data: string | ArrayBufferLike | Blob | ArrayBufferView): void {
    this.sent.push(data);
  }

  close(_code?: number, _reason?: string): void {
    if (this.closed) return;
    this.readyState = WebSocket.CLOSING;
    this.dispatchEvent(new CloseEvent("close"));
    this.readyState = WebSocket.CLOSED;
    this.closed = true;
  }

  addEventListener(type: string, listener: Listener): void {
    (this.listeners[type] ||= new Set()).add(listener);
  }
  removeEventListener(type: string, listener: Listener): void {
    this.listeners[type]?.delete(listener);
  }
  dispatchEvent(event: Event): boolean {
    const set = this.listeners[event.type];
    set?.forEach((l) => l.call(this, event));
    const handler = (this as Record<string, unknown>)["on" + event.type];
    if (typeof handler === "function") {
      (handler as (evt: Event) => void).call(this, event);
    }
    return true;
  }

  /** Programmatically transition to OPEN state. */
  _open() {
    this.readyState = WebSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }
  /** Inject an incoming string or binary message. */
  _message(data: unknown) {
    this.dispatchEvent(new MessageEvent("message", { data }));
  }
  /** Trigger an error event. */
  _error() {
    this.dispatchEvent(new Event("error"));
  }
}
