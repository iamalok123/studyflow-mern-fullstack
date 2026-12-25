import { EventEmitter } from "node:events";
import { vi } from "vitest";

export const mockJsonResponse = (): any => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn(),
});

/** Response double that records SSE writes and can simulate a client disconnect. */
export class MockStreamResponse extends EventEmitter {
  writableEnded = false;
  raw = "";
  headers: Record<string, string> = {};
  setHeader(name: string, value: string) {
    this.headers[name] = value;
  }
  flushHeaders() {}
  write(data: string) {
    this.raw += data;
    return true;
  }
  end() {
    this.writableEnded = true;
    this.emit("close");
  }
  disconnect() {
    this.emit("close");
  }
  /** Parsed `data:` payloads in order; [DONE] stays a string. */
  get events(): any[] {
    return this.raw
      .split("\n\n")
      .filter(Boolean)
      .map((frame) => frame.replace(/^data: /, ""))
      .map((data) => (data === "[DONE]" ? data : JSON.parse(data)));
  }
}
