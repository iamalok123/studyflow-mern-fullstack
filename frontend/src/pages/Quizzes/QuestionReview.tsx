import React from 'react';
import { Check, X } from 'lucide-react';

export interface QuestionResult {
  questionIndex: number;
  question: string;
  options: string[];
  correctAnswer: string;
  selectedAnswer: string | null;
  isCorrect: boolean | null;
  explanation?: string;
}

const QuestionReview: React.FC<{ result: QuestionResult }> = ({ result }) => (
  <article id={`question-${result.questionIndex + 1}`} className="app-panel scroll-mt-6 p-5 sm:p-6">
    <p className={`flex items-center gap-1.5 text-sm font-bold ${result.isCorrect ? 'text-emerald-800' : 'text-rose-700'}`}>
      {result.isCorrect ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" strokeWidth={3} />}
      Question {result.questionIndex + 1}: {result.isCorrect ? 'correct' : 'incorrect'}
    </p>
    <h3 className="mb-4 mt-2 text-lg font-bold leading-relaxed text-slate-950">{result.question}</h3>
    <ul className="space-y-2">
      {result.options.map((option, index) => {
        const isAnswer = option === result.correctAnswer;
        const isMistake = !isAnswer && option === result.selectedAnswer;
        return (
          <li
            key={index}
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              isAnswer
                ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                : isMistake
                  ? 'border-rose-300 bg-rose-50 text-rose-950'
                  : 'border-slate-200 text-slate-700'
            }`}
          >
            {option}
            {(isAnswer || isMistake) && <span className="shrink-0 text-xs font-bold">{isAnswer ? 'Correct answer' : 'Your answer'}</span>}
          </li>
        );
      })}
    </ul>
    {result.explanation && (
      <div className="mt-4 rounded-xl bg-[#EEF6F2] p-4 text-sm leading-relaxed text-slate-800">
        <p className="mb-1 font-bold text-slate-950">Why</p>
        {result.explanation}
      </div>
    )}
  </article>
);

export default QuestionReview;
