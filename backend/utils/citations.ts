import { ICitation } from "../types/models.js";
import { VectorSearchResult } from "./vectorSearchService.js";

/** One citation per document page, in the order the chunks were ranked. */
export const buildCitations = (chunks: VectorSearchResult[]): ICitation[] => {
  const citations = new Map<string, ICitation>();
  for (const chunk of chunks) {
    const key = `${chunk.documentId}_${chunk.pageNumber}`;
    if (!citations.has(key)) {
      citations.set(key, {
        pageNumber: chunk.pageNumber,
        documentTitle: chunk.documentTitle || "Document",
        chunkIndex: chunk.chunkIndex,
        documentId: chunk.documentId,
      });
    }
  }
  return Array.from(citations.values());
};
