/** Characters of source text sent to Gemini for one generation (about 10k tokens). */
export const SOURCE_TEXT_BUDGET = 40000;

const GAP = "\n\n[...]\n\n";
const TARGET_WINDOW = 5000;
const MIN_WINDOWS = 3;

/** End of the last paragraph, line, sentence or word in text[from, to), or -1. */
const lastBoundary = (text: string, from: number, to: number): number => {
  const range = text.slice(from, to);
  for (const separator of ["\n\n", "\n", ". ", " "]) {
    const index = range.lastIndexOf(separator);
    if (index !== -1) return from + index + separator.trimEnd().length;
  }
  return -1;
};

/** Start of the first paragraph, line, sentence or word in text[from, to), or -1. */
const firstBoundary = (text: string, from: number, to: number): number => {
  const range = text.slice(from, to);
  for (const separator of ["\n\n", "\n", ". ", " "]) {
    const index = range.indexOf(separator);
    if (index !== -1) return from + index + separator.length;
  }
  return -1;
};

/**
 * Shortens a text to at most `budget` characters by keeping evenly spaced
 * excerpts, always including its beginning and end. Excerpts start and end at a
 * paragraph boundary where one is near, and skipped passages are marked "[...]".
 */
export const sampleText = (text: string, budget: number = SOURCE_TEXT_BUDGET): string => {
  if (text.length <= budget) return text;

  const windowCount = Math.max(MIN_WINDOWS, Math.round(budget / TARGET_WINDOW));
  const size = Math.floor((budget - GAP.length * (windowCount - 1)) / windowCount);
  if (size < 100) return text.slice(0, Math.max(0, budget));

  const step = (text.length - size) / (windowCount - 1);
  const slack = Math.floor(size * 0.2);
  const excerpts: string[] = [];

  for (let i = 0; i < windowCount; i++) {
    let start = Math.round(i * step);
    let end = start + size;
    if (i > 0) {
      const boundary = firstBoundary(text, start, start + slack);
      if (boundary !== -1) start = boundary;
    }
    if (i < windowCount - 1) {
      const boundary = lastBoundary(text, end - slack, end);
      if (boundary !== -1) end = boundary;
    }
    excerpts.push(text.slice(start, end).trim());
  }

  return excerpts.join(GAP);
};

export interface SourceDocument {
  title: string;
  text: string;
}

/**
 * Combines documents into one text of at most `budget` characters. Every document
 * gets an equal share; what a short document leaves unused goes to the longer ones.
 */
export const sampleDocuments = (
  documents: SourceDocument[],
  budget: number = SOURCE_TEXT_BUDGET
): string => {
  const separator = "\n\n";
  const headers = documents.map((doc) => `=== DOCUMENT: "${doc.title}" ===\n`);
  const overhead =
    headers.reduce((total, header) => total + header.length, 0) +
    separator.length * Math.max(0, documents.length - 1);

  let remaining = Math.max(0, budget - overhead);
  const shares = new Array<number>(documents.length);
  documents
    .map((doc, index) => ({ index, length: doc.text.length }))
    .sort((a, b) => a.length - b.length)
    .forEach(({ index, length }, position) => {
      shares[index] = Math.min(length, Math.floor(remaining / (documents.length - position)));
      remaining -= shares[index];
    });

  return documents
    .map((doc, index) => headers[index] + sampleText(doc.text, shares[index]))
    .join(separator);
};
