import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { Types } from "mongoose";
import ChatHistory from "../models/ChatHistory.js";
import Document from "../models/Document.js";
import Workspace from "../models/Workspace.js";
import { fakeCollection } from "./helpers/fakeCollection.js";
import { MockStreamResponse } from "./helpers/mockHttp.js";

const { generateContentStream, searchSimilarChunks } = vi.hoisted(() => {
  process.env.GEMINI_API_KEY = "test-key";
  return { generateContentStream: vi.fn(), searchSimilarChunks: vi.fn() };
});
vi.mock("@google/genai", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = { generateContentStream };
  },
}));
vi.mock("../utils/vectorSearchService.js", () => ({ searchSimilarChunks }));

import {
  streamChat,
  streamDocumentSummary,
  streamExplainConcept,
  streamWorkspaceSummary,
  workspaceStreamChat,
} from "../controllers/aiController.js";

const userId = new Types.ObjectId();
const documentId = new Types.ObjectId();
const workspaceId = new Types.ObjectId();
const chunk = (pageNumber: number) => ({
  _id: new Types.ObjectId(), content: `page ${pageNumber}`, chunkIndex: pageNumber, pageNumber, documentId, documentTitle: "Biology", score: 1,
});
const status = (stage: string) => ({ type: "status", stage });

const streamOf = (...texts: string[]) =>
  (async function* () {
    for (const text of texts) yield { text };
  })();

let chats: ReturnType<typeof fakeCollection>;
let workspaces: ReturnType<typeof fakeCollection>;
let documents: ReturnType<typeof fakeCollection>;

beforeEach(() => {
  documents = fakeCollection(Document, [
    { _id: documentId, userId, title: "Biology", status: "Ready", totalChunks: 3, extractedText: "All about cells." },
  ]);
  workspaces = fakeCollection(Workspace, [{ _id: workspaceId, userId, title: "Finals", documents: [documentId] }]);
  chats = fakeCollection(ChatHistory, [
    {
      _id: new Types.ObjectId(), userId, documentId,
      messages: Array.from({ length: 40 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `message-${i}` })),
    },
  ]);
  searchSimilarChunks.mockResolvedValue([chunk(7), chunk(2), chunk(7)]);
  generateContentStream.mockImplementation(async () => streamOf("Hello", " world"));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

const run = async (handler: any, body: object, res = new MockStreamResponse()) => {
  const next = vi.fn();
  await handler({ user: { _id: userId }, body }, res, next);
  return { res, next };
};

describe("Streaming endpoints", () => {
  it("chat sends stages, citations, text and [DONE] in order", async () => {
    const { res, next } = await run(streamChat, { documentId: String(documentId), question: "What is a cell?" });

    expect(next).not.toHaveBeenCalled();
    expect(res.headers["Content-Type"]).toBe("text/event-stream");
    expect(res.events.map((e) => (e.type === "citations" ? "citations" : e))).toEqual([
      status("searching"),
      status("reading"),
      "citations",
      status("writing"),
      { text: "Hello" },
      { text: " world" },
      "[DONE]",
    ]);
    expect(res.events[2].citations.map((c: any) => c.pageNumber)).toEqual([2, 7]);
    expect(res.writableEnded).toBe(true);
  });

  it("chat uses only the latest messages and appends the exchange atomically", async () => {
    await run(streamChat, { documentId: String(documentId), question: "q".repeat(20000) });

    expect(chats.findOne.mock.calls[0][1]).toMatchObject({ projection: { messages: { $slice: -14 } } });
    const prompt = generateContentStream.mock.calls[0][0].contents;
    expect(prompt).toContain("Student: message-38\nAssistant: message-39");
    expect(prompt).not.toContain("message-25\n");

    const [filter, update, options] = chats.updateOne.mock.calls[0] as any[];
    expect(filter).toEqual({ userId, documentId });
    expect(options.upsert).toBe(true);
    expect(update.$push.messages.$slice).toBe(-100);
    const [question, answer] = update.$push.messages.$each;
    expect(question).toMatchObject({ role: "user" });
    expect(question.content).toHaveLength(12000);
    expect(answer).toMatchObject({ role: "assistant", content: "Hello world", relevantChunks: [7, 2, 7] });
    expect(answer.citations).toHaveLength(2);
    expect(update.$setOnInsert).not.toHaveProperty("messages"); // would conflict with $push
  });

  it("sends [DONE] before saving but keeps the response open until the save finishes", async () => {
    const res = new MockStreamResponse();
    chats.updateOne.mockImplementation((async () => {
      expect(res.events.at(-1)).toBe("[DONE]");
      expect(res.writableEnded).toBe(false);
      return { matchedCount: 1 };
    }) as any);
    await run(streamChat, { documentId: String(documentId), question: "hi" }, res);
    expect(chats.updateOne).toHaveBeenCalledTimes(1);
    expect(res.writableEnded).toBe(true);
  });

  it("workspace chat filters documents without loading their text", async () => {
    const { res } = await run(workspaceStreamChat, { workspaceId: String(workspaceId), question: "hi" });
    expect(res.events.at(-1)).toBe("[DONE]");
    expect(documents.find.mock.calls[0][1]).toMatchObject({ projection: { _id: 1 } });
    expect(searchSimilarChunks.mock.calls[0][0].documentIds).toEqual([documentId]);
    expect((chats.updateOne.mock.calls[0] as any[])[0]).toEqual({ userId, workspaceId });
  });

  it("aborts the Gemini request when the client disconnects", async () => {
    const res = new MockStreamResponse();
    let signal: AbortSignal | undefined;
    generateContentStream.mockImplementation(async ({ config }: any) => {
      signal = config.abortSignal;
      return (async function* () {
        yield { text: "partial" };
        res.disconnect();
        throw new DOMException("aborted", "AbortError");
      })();
    });
    await run(streamWorkspaceSummary, { workspaceId: String(workspaceId) }, res);
    expect(signal?.aborted).toBe(true);
    expect(res.events.at(-1)).toEqual({ text: "partial" });
    expect(workspaces.updateOne).not.toHaveBeenCalled();
  });

  it("document summary streams without citations", async () => {
    const { res } = await run(streamDocumentSummary, { documentId: String(documentId) });
    expect(res.events).toEqual([
      status("searching"), status("reading"), status("writing"), { text: "Hello" }, { text: " world" }, "[DONE]",
    ]);
    expect(generateContentStream.mock.calls[0][0].contents).toContain("All about cells.");
  });

  it("workspace summary is saved once complete", async () => {
    await run(streamWorkspaceSummary, { workspaceId: String(workspaceId) });
    expect((workspaces.updateOne.mock.calls[0] as any[])[1].$set).toMatchObject({
      summary: "Hello world",
      summaryGeneratedAt: expect.any(Date),
    });
  });

  it("explain streams citations before text", async () => {
    const { res } = await run(streamExplainConcept, { documentId: String(documentId), concept: "cell" });
    expect(res.events.map((e) => e.type ?? (e.text ? "text" : e))).toEqual([
      "status", "status", "citations", "status", "text", "text", "[DONE]",
    ]);
  });

  it("reports errors inside the stream once it has started", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    generateContentStream.mockRejectedValue(new Error("secret detail"));
    const { res, next } = await run(streamDocumentSummary, { documentId: String(documentId) });
    expect(res.events.at(-1)).toEqual({ error: "Failed to generate summary" });
    expect(res.writableEnded).toBe(true);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an unknown document with 404 before streaming", async () => {
    const { res, next } = await run(streamChat, { documentId: String(new Types.ObjectId()), question: "hi" });
    expect(next.mock.calls[0][0]).toMatchObject({ statusCode: 404 });
    expect(res.raw).toBe("");
  });
});
