import { useCallback, useState } from 'react';

type Answers = Record<number, number>;
const draftKey = (quizId: string) => `quiz-draft:${quizId}`;

const readDraft = (quizId: string): Answers => {
  try {
    return JSON.parse(sessionStorage.getItem(draftKey(quizId)) || '{}') ?? {};
  } catch {
    return {};
  }
};

/** Chosen option per question, kept in this tab so a refresh doesn't lose a half-finished quiz. */
export const useQuizDraft = (quizId: string) => {
  const [answers, setAnswers] = useState<Answers>(() => readDraft(quizId));

  const choose = useCallback(
    (question: number, option: number) => {
      const next = { ...answers, [question]: option };
      setAnswers(next);
      try {
        sessionStorage.setItem(draftKey(quizId), JSON.stringify(next));
      } catch {
        // Storage can be full or blocked; the quiz still works without a draft.
      }
    },
    [answers, quizId]
  );
  const clearDraft = useCallback(() => sessionStorage.removeItem(draftKey(quizId)), [quizId]);

  return { answers, choose, clearDraft };
};
