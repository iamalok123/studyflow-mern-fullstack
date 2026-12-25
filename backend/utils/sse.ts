import { Response } from "express";
import { ICitation } from "../types/models.js";

export type StreamStage = "searching" | "reading" | "writing";

export interface SseStream {
  /** Aborts when the client disconnects before the response has ended. */
  signal: AbortSignal;
  status: (stage: StreamStage) => void;
  citations: (citations: ICitation[]) => void;
  /** Sends answer text, announcing the "writing" stage before the first piece. */
  text: (text: string) => void;
  done: () => void;
}

const openSse = (res: Response): SseStream & { error: (message: string) => void } => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });

  const send = (data: string) => {
    if (controller.signal.aborted || res.writableEnded) return;
    res.write(`data: ${data}\n\n`);
    // Only present when compression middleware wraps the response
    (res as Response & { flush?: () => void }).flush?.();
  };
  const sendJson = (payload: object) => send(JSON.stringify(payload));

  let isWriting = false;

  return {
    signal: controller.signal,
    status: (stage) => sendJson({ type: "status", stage }),
    citations: (citations) => sendJson({ type: "citations", citations }),
    text: (text) => {
      if (!isWriting) {
        isWriting = true;
        sendJson({ type: "status", stage: "writing" });
      }
      sendJson({ text });
    },
    done: () => send("[DONE]"),
    error: (message) => sendJson({ error: message }),
  };
};

/**
 * Runs an SSE handler. Once headers are flushed an error can only be reported
 * inside the stream, so the handler's errors end up there instead of in next().
 */
export const runSse = async (
  res: Response,
  label: string,
  handler: (stream: SseStream) => Promise<void>
): Promise<void> => {
  const stream = openSse(res);
  try {
    await handler(stream);
  } catch (error: any) {
    console.error(`${label} error:`, error);
    stream.error(error?.message || "Streaming failed");
  } finally {
    if (!res.writableEnded) res.end();
  }
};
