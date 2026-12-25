import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";

const embedContent = vi.fn();
const generateContent = vi.fn();
vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = { embedContent, generateContent };
  },
  Type: { STRING: "STRING", ARRAY: "ARRAY", OBJECT: "OBJECT" },
}));

import Document from "../models/Document.js";
import DocumentChunk from "../models/DocumentChunk.js";
import { generateDocumentEmbeddings } from "../utils/embeddingService.js";
import { generateSummary } from "../utils/geminiService.js";
import { searchSimilarChunks } from "../utils/vectorSearchService.js";

const rateLimit = (message: string) => Object.assign(new Error(message), { status: 429 });
const vector = new Array(768).fill(0.1);
const id = () => new mongoose.Types.ObjectId();
const query = (result: unknown) => {
  const chain: any = { select: vi.fn(() => chain), lean: vi.fn(async () => result) };
  return chain;
};

beforeEach(() => {
  process.env.GEMINI_API_KEY = "test";
  embedContent.mockReset();
  generateContent.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("Gemini daily limit", () => {
  it("says so at once instead of retrying", async () => {
    generateContent.mockRejectedValue(rateLimit("quotaId: GenerateRequestsPerDayPerProjectPerModel-FreeTier"));
    await expect(generateSummary("Some text")).rejects.toThrow(/free AI limit is used up/);
    expect(generateContent).toHaveBeenCalledTimes(1);
  });
});

describe("embedding a large document", () => {
  it("keeps what was embedded and stops asking once the limit is reached", async () => {
    const texts = Array.from({ length: 200 }, (_, i) => `chunk ${i}`);
    embedContent.mockImplementation(async ({ contents }: any) => {
      if (embedContent.mock.calls.length > 1) throw rateLimit("EmbedContentRequestsPerDay");
      return { embeddings: contents.map(() => ({ values: vector })) };
    });

    const embeddings = await generateDocumentEmbeddings(texts);
    expect(embeddings).toHaveLength(200);
    expect(embeddings.filter(Boolean)).toHaveLength(20);
    expect(embedContent.mock.calls.length).toBeLessThanOrEqual(4);
  });

  it("gives up when its time is over", async () => {
    embedContent.mockImplementation(
      ({ config }: any) =>
        new Promise((_, reject) => config.abortSignal.addEventListener("abort", () => reject(new Error("aborted"))))
    );
    expect(await generateDocumentEmbeddings(["a", "b"], 30)).toEqual([null, null]);
  });
});

describe("search without embeddings", () => {
  const documentId = id();
  const chunk = (content: string, chunkIndex: number, embedding?: number[]) => ({
    _id: id(), content, chunkIndex, pageNumber: chunkIndex + 1, documentId, embedding,
  });
  const search = (text: string) => searchSimilarChunks({ userId: id(), documentId, query: text });

  beforeEach(() => {
    vi.spyOn(Document, "find").mockImplementation(() => query([{ _id: documentId, title: "Biology" }]));
  });

  it("falls back to keywords when the query can't be embedded", async () => {
    embedContent.mockRejectedValue(rateLimit("PerDay"));
    vi.spyOn(DocumentChunk, "find").mockReturnValue(
      query([chunk("Weather patterns over oceans", 0), chunk("Glycolysis splits glucose", 1)])
    );
    const results = await search("what is glycolysis alpha");
    expect(results.map((result) => result.chunkIndex)).toEqual([1]);
    expect(results[0].documentTitle).toBe("Biology");
  });

  it("answers a broad question from the opening pages", async () => {
    embedContent.mockRejectedValue(rateLimit("PerDay"));
    vi.spyOn(DocumentChunk, "find").mockReturnValue(query([chunk("Second", 1), chunk("First", 0)]));
    const results = await search("tell me the main topic");
    expect(results.map((result) => result.content)).toEqual(["First", "Second"]);
  });

  it("finds chunks that vector search can't see", async () => {
    embedContent.mockResolvedValue({ embeddings: [{ values: vector }] });
    vi.spyOn(DocumentChunk, "aggregate").mockResolvedValue([{ ...chunk("Cell walls", 0), score: 0.6 }]);
    vi.spyOn(Document, "exists").mockResolvedValue({ _id: documentId } as any);
    const find = vi.spyOn(DocumentChunk, "find").mockReturnValue(query([chunk("Glycolysis splits glucose", 7)]));
    const results = await search("explain glycolysis splitting glucose");
    expect(results.map((result) => result.chunkIndex)).toContain(7);
    expect(find.mock.calls[0][0]).toMatchObject({ embedding: { $exists: false } });
  });

  it("reads the stored text of a document that was never indexed", async () => {
    embedContent.mockResolvedValue({ embeddings: [{ values: vector }] });
    vi.spyOn(DocumentChunk, "aggregate").mockResolvedValue([]);
    vi.spyOn(DocumentChunk, "find").mockReturnValue(query([]));
    vi.spyOn(Document, "find").mockImplementation(() =>
      query([{ _id: documentId, title: "Biology", extractedText: "Glycolysis splits glucose into pyruvate in the cytoplasm of the cell." }])
    );
    const results = await search("glycolysis glucose");
    expect(results).toHaveLength(1);
    expect(results[0].content).toContain("pyruvate");
  });
});
