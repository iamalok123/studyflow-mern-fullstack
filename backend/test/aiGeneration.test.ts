import { beforeEach, describe, expect, it, vi } from "vitest";
import { parseFlashcards, parseMindmap, parseQuizQuestions } from "../utils/aiParsers.js";
import { mapWithConcurrency } from "../utils/concurrency.js";
import { LruCache } from "../utils/lruCache.js";

const { generateContent, embedContent } = vi.hoisted(() => {
  process.env.GEMINI_API_KEY = "test-key";
  return { generateContent: vi.fn(), embedContent: vi.fn() };
});
vi.mock("@google/genai", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = { generateContent, embedContent };
  },
}));

import * as geminiService from "../utils/geminiService.js";
import { generateDocumentEmbeddings, generateQueryEmbedding } from "../utils/embeddingService.js";

const question = (overrides = {}) => ({
  question: "Q?",
  options: ["a", "b", "c", "d"],
  correctAnswer: "b",
  explanation: "because",
  difficulty: "easy",
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("AI output parsers", () => {
  it("parses flashcards, dropping incomplete ones and honouring the count", () => {
    const card = { question: " Q ", answer: "A", difficulty: "HARD" };
    const raw = JSON.stringify([card, { question: "no answer" }, card, card]);
    expect(parseFlashcards(raw, 2)).toEqual([
      { question: "Q", answer: "A", difficulty: "Hard" },
      { question: "Q", answer: "A", difficulty: "Hard" },
    ]);
    expect(parseFlashcards("not json", 5)).toEqual([]);
  });

  it("accepts fenced JSON", () => {
    expect(parseFlashcards('```json\n[{"question":"Q","answer":"A"}]\n```', 5)).toHaveLength(1);
  });

  it("keeps only quiz questions that can be scored", () => {
    const raw = JSON.stringify([
      question(),
      question({ options: ["a", "b", "c"] }),
      question({ options: ["a", "a", "b", "c"] }),
      question({ correctAnswer: "z" }),
    ]);
    expect(parseQuizQuestions(raw, 20)).toEqual([question({ difficulty: "Easy" })]);
  });

  it("limits mindmap depth and title length", () => {
    const leaf = { title: "4", children: [{ title: "5" }] };
    const raw = JSON.stringify({
      title: "x".repeat(200),
      children: [{ title: "1", children: [{ title: "2", children: [{ title: "3", children: [leaf] }] }] }, {}],
    });
    const mindmap = parseMindmap(raw)!;
    expect(mindmap.title).toHaveLength(160);
    expect(mindmap.children).toHaveLength(1);
    expect(mindmap.children[0].children[0].children[0]).toEqual({ title: "3", children: [] });
    expect(parseMindmap("nope")).toBeNull();
  });
});

describe("Gemini requests", () => {
  it("asks for structured JSON with room for every question", async () => {
    generateContent.mockResolvedValue({ text: JSON.stringify([question()]) });
    await geminiService.generateQuiz("text", 20);
    const { config } = generateContent.mock.calls[0][0];
    expect(config.responseMimeType).toBe("application/json");
    expect(config.maxOutputTokens).toBeGreaterThanOrEqual(8000);
    expect(geminiService.quizTokenLimit(20)).toBeGreaterThan(geminiService.quizTokenLimit(5));
  });

  it("includes the end of a long document in the prompt", async () => {
    generateContent.mockResolvedValue({ text: "[]" });
    await geminiService.generateFlashcards(`${"filler text. ".repeat(20000)}FINAL CHAPTER`, 5);
    expect(generateContent.mock.calls[0][0].contents).toContain("FINAL CHAPTER");
  });

  it("embeds batches in order with at most 3 in flight", async () => {
    let inFlight = 0;
    let peak = 0;
    embedContent.mockImplementation(async ({ contents }: { contents: string[] }) => {
      peak = Math.max(peak, ++inFlight);
      await new Promise((resolve) => setTimeout(resolve, 5));
      inFlight--;
      return { embeddings: contents.map((text) => ({ values: [Number(text)] })) };
    });
    const texts = Array.from({ length: 130 }, (_, i) => String(i));
    expect(await generateDocumentEmbeddings(texts)).toEqual(texts.map((t) => [Number(t)]));
    expect(embedContent).toHaveBeenCalledTimes(7);
    expect(peak).toBe(3);
  });

  it("caches repeated query embeddings", async () => {
    embedContent.mockResolvedValue({ embeddings: [{ values: [1, 2] }] });
    await generateQueryEmbedding("what is dna");
    expect(await generateQueryEmbedding(" what is dna ")).toEqual([1, 2]);
    expect(embedContent).toHaveBeenCalledTimes(1);
  });
});

describe("Small utilities", () => {
  it("evicts the least recently used entry", () => {
    const cache = new LruCache<string, number>(2);
    cache.set("a", 1);
    cache.set("b", 2);
    cache.get("a");
    cache.set("c", 3);
    expect([cache.get("a"), cache.get("b"), cache.get("c")]).toEqual([1, undefined, 3]);
  });

  it("rejects when a concurrent task fails", async () => {
    await expect(mapWithConcurrency([1, 2, 3], 2, async () => { throw new Error("x"); })).rejects.toThrow("x");
  });
});
