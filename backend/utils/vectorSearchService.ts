import { Types } from "mongoose";
import DocumentChunk from "../models/DocumentChunk.js";
import Document from "../models/Document.js";
import { generateQueryEmbedding, cosineSimilarity } from "./embeddingService.js";
import { calculateBM25Score, combineHybridScores } from "./bm25.js";
import { recursiveChunkText } from "./textChunker.js";

export interface VectorSearchResult {
  _id: string | Types.ObjectId;
  content: string;
  chunkIndex: number;
  pageNumber: number;
  documentId: Types.ObjectId | string;
  workspaceId?: Types.ObjectId | string | null;
  documentTitle?: string;
  score: number;
  vectorScore?: number;
  lexicalScore?: number;
}

export interface SearchOptions {
  userId: Types.ObjectId | string;
  documentId?: Types.ObjectId | string;
  workspaceId?: Types.ObjectId | string;
  documentIds?: (Types.ObjectId | string)[];
  query: string;
  limit?: number;
  minScore?: number;
  searchMode?: "hybrid" | "vector" | "keyword";
  vectorWeight?: number;
}

/** Embeds the query, or returns [] when the API can't, so search continues by keyword. */
const embedQuery = async (query: string): Promise<number[]> => {
  try {
    return await generateQueryEmbedding(query);
  } catch (error) {
    console.warn("Query embedding failed, searching by keyword:", (error as Error)?.message || error);
    return [];
  }
};

/** Chunks of documents that were never indexed, cut from their stored text. */
const chunkStoredText = async (filter: Record<string, any>): Promise<any[]> => {
  const documents = await Document.find(filter).select("extractedText").lean();
  return documents.flatMap((document) =>
    recursiveChunkText(document.extractedText || "", 1500, 200).map((chunk) => ({
      _id: `${document._id}-${chunk.chunkIndex}`,
      content: chunk.content,
      chunkIndex: chunk.chunkIndex,
      pageNumber: chunk.pageNumber,
      documentId: document._id,
    }))
  );
};

/**
 * Searches for relevant document chunks using Hybrid RAG Search:
 * Combines dense semantic vector similarity with BM25 lexical keyword matching
 * for superior precision on technical terms, acronyms, code identifiers, and formulas.
 */
export const searchSimilarChunks = async ({
  userId,
  documentId,
  workspaceId,
  documentIds,
  query,
  limit = 6,
  minScore = 0.30,
  searchMode = "hybrid",
  vectorWeight = 0.65,
}: SearchOptions): Promise<VectorSearchResult[]> => {
  if (!query || !query.trim()) {
    return [];
  }

  // 1. Generate query embedding vector (768-dim) for semantic search
  const queryVector = searchMode !== "keyword" ? await embedQuery(query) : [];

  const userObjectId = typeof userId === "string" ? new Types.ObjectId(userId) : userId;
  const docObjectId = documentId
    ? typeof documentId === "string"
      ? new Types.ObjectId(documentId)
      : documentId
    : null;
  const wsObjectId = workspaceId
    ? typeof workspaceId === "string"
      ? new Types.ObjectId(workspaceId)
      : workspaceId
    : null;
  const docObjectIds = Array.isArray(documentIds) && documentIds.length > 0
    ? documentIds.map((id) => (typeof id === "string" ? new Types.ObjectId(id) : id))
    : null;

  // Build filter condition for Atlas Vector Search
  const filter: Record<string, any> = {
    userId: { $eq: userObjectId },
  };

  if (docObjectId) {
    filter.documentId = { $eq: docObjectId };
  } else if (docObjectIds && docObjectIds.length > 0) {
    filter.documentId = { $in: docObjectIds };
  } else if (wsObjectId) {
    filter.workspaceId = { $eq: wsObjectId };
  }

  // The same scope, as ordinary queries
  const scope: Record<string, any> = { userId: userObjectId };
  const documentScope: Record<string, any> = { userId: userObjectId };
  if (docObjectId) {
    scope.documentId = docObjectId;
    documentScope._id = docObjectId;
  } else if (docObjectIds) {
    scope.documentId = { $in: docObjectIds };
    documentScope._id = { $in: docObjectIds };
  } else if (wsObjectId) {
    scope.workspaceId = wsObjectId;
  }

  // 2. Attempt Atlas Vector Search (if semantic vector search is active)
  if (searchMode !== "keyword" && queryVector.length > 0) {
    try {
      const candidatesToFetch = Math.max(30, limit * 4);
      const pipeline: any[] = [
        {
          $vectorSearch: {
            index: "vector_index",
            path: "embedding",
            queryVector: queryVector,
            numCandidates: Math.max(80, candidatesToFetch * 3),
            limit: candidatesToFetch,
            filter: filter,
          },
        },
        {
          $project: {
            _id: 1,
            content: 1,
            chunkIndex: 1,
            pageNumber: 1,
            documentId: 1,
            workspaceId: 1,
            score: { $meta: "vectorSearchScore" },
          },
        },
      ];

      const results = await DocumentChunk.aggregate(pipeline);

      if (results && results.length > 0) {
        // Compute BM25 lexical scores & hybrid re-ranking
        const hybridResults: VectorSearchResult[] = results.map((r: any) => {
          const vectorScore = typeof r.score === "number" ? r.score : 0.5;
          const lexicalScore = calculateBM25Score(query, r.content);
          const finalScore =
            searchMode === "vector"
              ? vectorScore
              : combineHybridScores(vectorScore, lexicalScore, vectorWeight);

          return {
            _id: r._id,
            content: r.content,
            chunkIndex: r.chunkIndex,
            pageNumber: r.pageNumber || 1,
            documentId: r.documentId,
            workspaceId: r.workspaceId || null,
            score: finalScore,
            vectorScore,
            lexicalScore,
          };
        });

        // Vector search can't see chunks without an embedding, so match those by keyword
        if (await Document.exists({ ...documentScope, vectorStatus: "failed" })) {
          const unembedded = await DocumentChunk.find({ ...scope, embedding: { $exists: false } })
            .select("content chunkIndex pageNumber documentId workspaceId")
            .lean();
          for (const chunk of unembedded) {
            const lexicalScore = calculateBM25Score(query, chunk.content);
            hybridResults.push({ ...chunk, score: lexicalScore, vectorScore: 0, lexicalScore });
          }
        }

        // Filter by minScore and sort descending
        const rankedResults = hybridResults
          .filter((item) => item.score >= minScore)
          .sort((a, b) => b.score - a.score)
          .slice(0, limit);

        if (rankedResults.length > 0) {
          const docIds = Array.from(new Set(rankedResults.map((r) => r.documentId.toString())));
          const docs = await Document.find({ _id: { $in: docIds } }).select("title").lean();
          const titleMap = new Map(docs.map((d) => [d._id.toString(), d.title]));

          return rankedResults.map((r) => ({
            ...r,
            documentTitle: titleMap.get(r.documentId.toString()) || "",
          }));
        }
      }
    } catch {
      // Graceful fallback to in-memory similarity & BM25
    }
  }

  // 3. Fallback: In-Memory Hybrid Search (Vector Cosine + BM25 Lexical)
  // Embeddings are most of a chunk's size, so they are only loaded when there is something to compare
  let candidateChunks: any[] = await DocumentChunk.find(scope)
    .select(`content chunkIndex pageNumber documentId workspaceId${queryVector.length > 0 ? " embedding" : ""}`)
    .lean();

  if (candidateChunks.length === 0 && documentScope._id) {
    candidateChunks = await chunkStoredText(documentScope);
  }
  if (candidateChunks.length === 0) {
    return [];
  }

  const scoredCandidates: VectorSearchResult[] = [];

  for (const chunk of candidateChunks) {
    const lexicalScore = calculateBM25Score(query, chunk.content);

    let vectorScore = 0;
    const isComparable = queryVector.length > 0 && chunk.embedding?.length > 0;
    if (isComparable) {
      vectorScore = cosineSimilarity(queryVector, chunk.embedding);
    }

    let finalScore = 0;
    if (searchMode === "keyword" || !isComparable) {
      finalScore = lexicalScore;
    } else if (searchMode === "vector") {
      finalScore = vectorScore;
    } else {
      finalScore = combineHybridScores(vectorScore, lexicalScore, vectorWeight);
    }

    if (finalScore >= minScore) {
      scoredCandidates.push({
        _id: chunk._id,
        content: chunk.content,
        chunkIndex: chunk.chunkIndex,
        pageNumber: chunk.pageNumber || 1,
        documentId: chunk.documentId,
        workspaceId: chunk.workspaceId || null,
        score: finalScore,
        vectorScore,
        lexicalScore,
      });
    }
  }

  // Sort descending by hybrid score
  scoredCandidates.sort((a, b) => b.score - a.score);
  const topChunks = scoredCandidates.slice(0, limit);

  // "What is this about?" shares no keyword with the text; the opening pages answer it best
  if (topChunks.length === 0 && searchMode === "hybrid" && !candidateChunks.some((chunk) => chunk.embedding?.length > 0)) {
    const opening = [...candidateChunks].sort((a, b) => a.chunkIndex - b.chunkIndex).slice(0, limit);
    topChunks.push(...opening.map(({ embedding: _embedding, ...chunk }) => ({ ...chunk, score: 0 })));
  }

  // Enrich with document titles
  if (topChunks.length > 0) {
    const docIds = Array.from(new Set(topChunks.map((r) => r.documentId.toString())));
    const docs = await Document.find({ _id: { $in: docIds } }).select("title").lean();
    const titleMap = new Map(docs.map((d) => [d._id.toString(), d.title]));

    for (const chunk of topChunks) {
      chunk.documentTitle = titleMap.get(chunk.documentId.toString()) || "";
    }
  }

  return topChunks;
};
