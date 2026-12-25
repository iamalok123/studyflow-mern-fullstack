import { getAI, isRateLimited, retryWithBackoff } from "./geminiClient.js";
import { mapWithConcurrency } from "./concurrency.js";
import { LruCache } from "./lruCache.js";

const EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";

/**
 * Generate embedding for a single text (e.g. document chunk or query)
 */
export const generateSingleEmbedding = async (
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" = "RETRIEVAL_DOCUMENT",
  signal?: AbortSignal
): Promise<number[]> => {
  const ai = getAI();
  const trimmed = text.trim();
  if (!trimmed) {
    return new Array(768).fill(0);
  }

  const response = await retryWithBackoff(() =>
    ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: trimmed,
      config: {
        outputDimensionality: 768,
        taskType,
        abortSignal: signal,
      },
    }),
    signal
  );

  // Extract vector values from response
  if (response.embeddings && response.embeddings.length > 0 && response.embeddings[0].values) {
    return response.embeddings[0].values;
  }

  // Single embedding response structure
  const rawValues = (response as any)?.embedding?.values;
  if (Array.isArray(rawValues)) {
    return rawValues;
  }

  throw new Error("Failed to extract embedding vector from Gemini response");
};

const BATCH_SIZE = 20;
const BATCH_CONCURRENCY = 3;
/** Leaves room to fetch, chunk and save within the 60 seconds a serverless request gets. */
const EMBEDDING_BUDGET_MS = 25_000;

const embedBatch = async (texts: string[], signal: AbortSignal): Promise<number[][]> => {
  try {
    const response = await retryWithBackoff(() =>
      getAI().models.embedContent({
        model: EMBEDDING_MODEL,
        contents: texts,
        config: {
          outputDimensionality: 768,
          taskType: "RETRIEVAL_DOCUMENT",
          abortSignal: signal,
        },
      }),
      signal
    );

    if (response.embeddings?.length === texts.length) {
      return response.embeddings.map((item) => item.values || new Array(768).fill(0));
    }
  } catch (batchErr) {
    // One request per text would only use up more of a limit that is already reached
    if (isRateLimited(batchErr) || signal.aborted) throw batchErr;
    console.warn("Batch embedding failed. Falling back to sequential embedding:", batchErr);
  }

  // Fallback: embed individually if the batch failed or returned a different count
  const vectors: number[][] = [];
  for (const text of texts) {
    vectors.push(await generateSingleEmbedding(text, "RETRIEVAL_DOCUMENT", signal));
  }
  return vectors;
};

/**
 * Generate embeddings for document chunks, in the order given.
 * Sends batches of up to 20 texts (payload limit), a few batches at a time.
 * Texts that could not be embedded within the time or rate limit come back as null.
 */
export const generateDocumentEmbeddings = async (
  texts: string[],
  budgetMs = EMBEDDING_BUDGET_MS
): Promise<(number[] | null)[]> => {
  if (!texts || texts.length === 0) {
    return [];
  }

  const batches: string[][] = [];
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    batches.push(texts.slice(i, i + BATCH_SIZE).map((t) => t.trim() || " "));
  }

  const signal = AbortSignal.timeout(budgetMs);
  let hasFailed = false;
  const vectors = await mapWithConcurrency<string[], (number[] | null)[]>(
    batches,
    BATCH_CONCURRENCY,
    async (batch) => {
      if (!hasFailed && !signal.aborted) {
        try {
          return await embedBatch(batch, signal);
        } catch (error) {
          hasFailed = true;
          console.error("Document embedding stopped early:", (error as Error)?.message || error);
        }
      }
      return batch.map(() => null);
    }
  );
  return vectors.flat();
};

const queryEmbeddingCache = new LruCache<string, number[]>(200);

/**
 * Generate embedding for a search query. Repeated queries are served from memory.
 */
export const generateQueryEmbedding = async (query: string): Promise<number[]> => {
  const key = query.trim();
  const cached = queryEmbeddingCache.get(key);
  if (cached) return cached;

  const embedding = await generateSingleEmbedding(key, "RETRIEVAL_QUERY");
  queryEmbeddingCache.set(key, embedding);
  return embedding;
};

/**
 * Compute Cosine Similarity between two vectors
 */
export const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
  if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) {
    return 0;
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
  if (magnitude === 0) return 0;
  return dotProduct / magnitude;
};
