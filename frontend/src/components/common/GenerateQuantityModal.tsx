import React, { useState } from 'react';
import { Minus, Plus, Sparkles } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import Spinner from './Spinner';

const MIN_LIMIT = 5;
const MAX_LIMIT = 20;
const PRESETS = [5, 10, 15, 20];
const clamp = (value: number) => Math.min(Math.max(value, MIN_LIMIT), MAX_LIMIT);

const STEP_BUTTON = 'press grid h-12 w-12 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:pointer-events-none disabled:opacity-40';

interface GenerateQuantityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (count: number) => void;
  title?: string;
  description?: string;
  type?: 'flashcard' | 'quiz' | string;
  defaultCount?: number;
  generating?: boolean;
}

const GenerateQuantityModal: React.FC<GenerateQuantityModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Generate Study Material',
  description = 'Select the quantity of items to generate. The limit is between 5 and 20.',
  type = 'flashcard',
  defaultCount = 5,
  generating = false,
}) => {
  const [count, setCount] = useState(() => clamp(defaultCount));
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) setCount(clamp(defaultCount));
  }

  const itemLabel = type === 'quiz' ? 'Questions' : 'Flashcards';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} panelClassName="max-w-md p-5 sm:p-8">
      <p className="text-sm font-medium leading-relaxed text-slate-600">{description}</p>

      <div className="my-6 flex flex-col items-center gap-5 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <div className="flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => setCount((current) => clamp(current - 1))}
            disabled={count <= MIN_LIMIT || generating}
            className={STEP_BUTTON}
            aria-label="Decrease quantity"
          >
            <Minus className="h-5 w-5" strokeWidth={2.5} />
          </button>
          <div className="min-w-20 text-center" aria-live="polite">
            <span className="block text-5xl font-black leading-none tracking-tight tabular-nums text-slate-950">{count}</span>
            <span className="mt-1 block text-xs font-semibold text-slate-600">{itemLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => setCount((current) => clamp(current + 1))}
            disabled={count >= MAX_LIMIT || generating}
            className={STEP_BUTTON}
            aria-label="Increase quantity"
          >
            <Plus className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>
        <div className="flex gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCount(preset)}
              disabled={generating}
              aria-pressed={count === preset}
              aria-label={`Set to ${preset}`}
              className={`press h-9 min-w-11 rounded-full px-3 text-xs font-bold ${count === preset ? 'bg-emerald-700 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300'}`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onClose} disabled={generating}>Cancel</Button>
        <Button onClick={() => onConfirm(clamp(count))} disabled={generating}>
          {generating ? <Spinner inline className="text-white" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
          {generating ? 'Generating...' : `Generate ${type === 'quiz' ? 'Quiz' : 'Cards'}`}
        </Button>
      </div>
    </Modal>
  );
};

export default GenerateQuantityModal;
