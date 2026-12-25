import { IFlashcardCard, IMindmapNode, IQuizQuestion } from "../types/models.js";

export type GeneratedFlashcard = Pick<IFlashcardCard, "question" | "answer" | "difficulty">;
export type GeneratedQuizQuestion = IQuizQuestion;

const MAX_NODE_TITLE = 160; // maxlength in the mindmap schema
const MAX_MINDMAP_DEPTH = 3;

/** Parses model output as JSON, ignoring a markdown fence; null if it is not valid JSON. */
const parseJson = (raw: string): any => {
  const text = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const parseItems = (raw: string): any[] => {
  const parsed = parseJson(raw);
  return Array.isArray(parsed) ? parsed : [];
};

const cleanString = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const parseDifficulty = (value: unknown): "Easy" | "Medium" | "Hard" => {
  const lower = cleanString(value).toLowerCase();
  if (lower === "easy") return "Easy";
  if (lower === "hard") return "Hard";
  return "Medium";
};

export const parseFlashcards = (raw: string, count: number): GeneratedFlashcard[] =>
  parseItems(raw)
    .map((item) => ({
      question: cleanString(item?.question),
      answer: cleanString(item?.answer),
      difficulty: parseDifficulty(item?.difficulty),
    }))
    .filter((card) => card.question && card.answer)
    .slice(0, count);

/** Drops questions that could not be scored: not 4 distinct options, or no option matching the answer. */
export const parseQuizQuestions = (raw: string, count: number): GeneratedQuizQuestion[] =>
  parseItems(raw)
    .map((item) => ({
      question: cleanString(item?.question),
      options: Array.isArray(item?.options) ? (item.options.map(cleanString) as string[]) : [],
      correctAnswer: cleanString(item?.correctAnswer),
      explanation: cleanString(item?.explanation),
      difficulty: parseDifficulty(item?.difficulty),
    }))
    .filter(
      ({ question, options, correctAnswer }) =>
        question &&
        options.length === 4 &&
        options.every(Boolean) &&
        new Set(options).size === 4 &&
        options.includes(correctAnswer)
    )
    .slice(0, count);

const normalizeMindmapNode = (node: any, depth = 0): IMindmapNode | null => {
  const title = cleanString(node?.title).slice(0, MAX_NODE_TITLE);
  if (!title) return null;

  const children =
    Array.isArray(node.children) && depth < MAX_MINDMAP_DEPTH
      ? node.children
          .map((child: any) => normalizeMindmapNode(child, depth + 1))
          .filter((child: IMindmapNode | null): child is IMindmapNode => child !== null)
      : [];

  return { title, children };
};

export const parseMindmap = (raw: string): IMindmapNode | null =>
  normalizeMindmapNode(parseJson(raw));
