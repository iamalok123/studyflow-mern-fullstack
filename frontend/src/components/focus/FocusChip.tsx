import React, { useState } from 'react';
import { Timer } from 'lucide-react';
import { usePresence } from '../layout/usePresence';
import FocusPopover from './FocusPopover';
import { phaseMs, useFocusState } from './focusTimer';
import { formatClock, useFocusCompletion, useSecondsLeft } from './useFocusClock';

const RADIUS = 8;
const LENGTH = 2 * Math.PI * RADIUS;

/** Header button for the focus timer. It is the only part of the shell that re-renders every second. */
const FocusChip: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const mounted = usePresence(isOpen);
  const state = useFocusState();
  const secondsLeft = useSecondsLeft(state);
  useFocusCompletion(state, secondsLeft);

  const active = state.status !== 'idle';
  const label = state.phase === 'break' ? 'Break' : 'Focus';
  const tone = state.phase === 'break' ? 'text-emerald-800' : 'text-pink-700';
  const left = (secondsLeft * 1000) / phaseMs(state);

  return (
    <div className='relative'>
      <button
        type='button'
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup='dialog'
        aria-expanded={isOpen}
        aria-label={active ? `${label} timer, ${state.status}` : 'Focus timer'}
        className={`press flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-bold ${active
          ? `border-current/25 bg-white ${tone}`
          : 'border-slate-200 bg-white text-slate-700 hover:border-pink-300 hover:text-pink-700'}`}
      >
        {active ? (
          <svg width='20' height='20' viewBox='0 0 20 20' className='-rotate-90' aria-hidden='true'>
            <circle cx='10' cy='10' r={RADIUS} fill='none' stroke='currentColor' strokeOpacity='0.2' strokeWidth='3' />
            <circle cx='10' cy='10' r={RADIUS} fill='none' stroke='currentColor' strokeWidth='3' strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - left)} />
          </svg>
        ) : (
          <Timer className='h-5 w-5' strokeWidth={2} aria-hidden='true' />
        )}
        {active
          ? <span className={`tabular-nums ${state.status === 'paused' ? 'opacity-70' : ''}`}>{formatClock(secondsLeft)}</span>
          : <span className='hidden lg:inline'>Focus</span>}
      </button>
      {mounted && <FocusPopover isOpen={isOpen} onClose={() => setIsOpen(false)} state={state} secondsLeft={secondsLeft} />}
    </div>
  );
};

export default FocusChip;
