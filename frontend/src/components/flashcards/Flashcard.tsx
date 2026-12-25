import React, { useState } from 'react';
import { Clock, RotateCcw, Star } from 'lucide-react';

const DIFFICULTY: Record<string, string> = {
  Easy: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Medium: 'bg-amber-50 text-amber-900 border-amber-200',
  Hard: 'bg-rose-50 text-rose-800 border-rose-200',
};

interface FlashcardProps {
  flashcard: any;
  onToggleStar: (cardId: string) => void;
  isFlipped?: boolean;
  onFlip?: () => void;
}

const Flashcard: React.FC<FlashcardProps> = ({ flashcard, onToggleStar, isFlipped: controlledFlipped, onFlip }) => {
  const [internalFlipped, setInternalFlipped] = useState(false);
  const isFlipped = controlledFlipped ?? internalFlipped;
  const flip = () => (onFlip ? onFlip() : setInternalFlipped(!internalFlipped));

  const renderFace = (side: 'question' | 'answer') => {
    const isAnswer = side === 'answer';
    return (
      <div
        inert={isAnswer !== isFlipped}
        className={`col-start-1 row-start-1 flex min-h-80 flex-col justify-between gap-6 rounded-3xl border p-6 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.25)] backface-hidden sm:p-8 ${
          isAnswer ? 'rotate-y-180 border-emerald-200 bg-[#EFF8F4]' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <span className={`rounded-full border px-2.5 py-1 ${DIFFICULTY[flashcard.difficulty] || DIFFICULTY.Medium}`}>{flashcard.difficulty}</span>
            {flashcard.interval > 0 && (
              <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
                <Clock className="h-3 w-3" />
                {flashcard.interval}d
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label={flashcard.isStarred ? 'Remove star' : 'Star this card'}
            aria-pressed={Boolean(flashcard.isStarred)}
            onClick={(event) => {
              event.stopPropagation();
              onToggleStar(flashcard._id);
            }}
            className={`press -m-2 grid h-10 w-10 place-items-center rounded-xl transition-colors ${
              flashcard.isStarred ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'
            }`}
          >
            <Star className="h-6 w-6" fill={flashcard.isStarred ? 'currentColor' : 'none'} />
          </button>
        </div>
        <p className="text-balance text-center text-xl font-bold leading-relaxed text-slate-950 wrap-anywhere">
          {isAnswer ? flashcard.answer : flashcard.question}
        </p>
        <button
          type="button"
          className="mx-auto flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-800"
          onClick={(event) => {
            event.stopPropagation();
            flip();
          }}
        >
          <RotateCcw className="h-4 w-4" />
          {isAnswer ? 'Show question' : 'Show answer'}
        </button>
      </div>
    );
  };

  return (
    <div className="perspective-distant">
      {/* Both faces share one grid cell, so the card is always as tall as its longer side. */}
      <div
        className={`grid cursor-pointer transition-transform duration-500 ease-out-soft transform-3d ${isFlipped ? 'rotate-y-180' : ''}`}
        onClick={flip}
      >
        {renderFace('question')}
        {renderFace('answer')}
      </div>
    </div>
  );
};

export default Flashcard;
