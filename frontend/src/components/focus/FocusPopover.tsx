import React, { useRef } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { formatMinutes } from '../../lib/format';
import { queries } from '../../lib/queries';
import { useResource } from '../../lib/resource';
import Button from '../common/Button';
import { useDialogFocus } from '../layout/useDialogFocus';
import ProgressRing from '../ui/ProgressRing';
import { choosePreset, FocusState, pauseFocus, phaseMs, PRESETS, resetFocus, resumeFocus, startFocus } from './focusTimer';
import { formatClock } from './useFocusClock';

interface FocusPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  state: FocusState;
  secondsLeft: number;
}

const FocusPopover: React.FC<FocusPopoverProps> = ({ isOpen, onClose, state, secondsLeft }) => {
  const panel = useRef<HTMLDivElement>(null);
  const { data } = useResource(queries.dashboard());
  useDialogFocus(panel, isOpen, onClose);

  const isBreak = state.phase === 'break';
  const isIdle = state.status === 'idle';
  const caption = state.status === 'paused' ? 'Paused' : isBreak ? 'Break' : isIdle ? 'Ready' : 'Focusing';

  return (
    <>
      {isOpen && <div className='fixed inset-0 z-40' onClick={onClose} aria-hidden='true' />}
      <div
        ref={panel}
        role='dialog'
        aria-label='Focus timer'
        tabIndex={-1}
        inert={!isOpen}
        className={`app-panel fixed inset-x-3 top-18 z-50 mx-auto max-w-xs p-5 outline-none sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-80 sm:max-w-none ${isOpen
          ? 'animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 ease-out-soft'
          : 'animate-out fade-out zoom-out-95 fill-mode-forwards duration-150'}`}
      >
        <div className='flex items-baseline justify-between gap-3'>
          <h2 className='text-base font-black text-slate-950'>Focus timer</h2>
          {data?.focus && <p className='text-xs font-semibold text-slate-600'>{formatMinutes(data.focus.todayMinutes)} today</p>}
        </div>

        <div className='my-5 flex justify-center'>
          <ProgressRing
            value={((secondsLeft * 1000) / phaseMs(state)) * 100}
            label={isBreak ? 'Break time left' : 'Focus time left'}
            size={176}
            stroke={12}
            color={isBreak ? '#059669' : '#DB2777'}
          >
            <div>
              <p className='text-4xl font-black tracking-tight tabular-nums text-slate-950'>{formatClock(secondsLeft)}</p>
              <p className='text-xs font-semibold text-slate-600'>{caption}</p>
            </div>
          </ProgressRing>
        </div>

        {isIdle && (
          <div className='mb-4 grid grid-cols-3 gap-2' role='group' aria-label='Session length'>
            {PRESETS.map(({ focus, rest }) => (
              <button
                key={focus}
                type='button'
                onClick={() => choosePreset(focus)}
                aria-pressed={state.focusMinutes === focus}
                aria-label={`${focus} minutes focus, ${rest} minutes break`}
                className={`press rounded-xl border py-2 text-center ${state.focusMinutes === focus
                  ? 'border-pink-700 bg-pink-50 text-pink-800'
                  : 'border-slate-200 text-slate-700 hover:border-pink-300'}`}
              >
                <span className='block text-sm font-black'>{focus} min</span>
                <span className='block text-xs font-medium'>{rest} min break</span>
              </button>
            ))}
          </div>
        )}

        <div className='flex gap-2'>
          {isIdle && (
            <Button onClick={startFocus} className='flex-1' data-autofocus>
              <Play className='h-4 w-4' aria-hidden='true' /> Start focus
            </Button>
          )}
          {state.status === 'running' && (
            <Button onClick={pauseFocus} className='flex-1' data-autofocus>
              <Pause className='h-4 w-4' aria-hidden='true' /> Pause
            </Button>
          )}
          {state.status === 'paused' && (
            <Button onClick={resumeFocus} className='flex-1' data-autofocus>
              <Play className='h-4 w-4' aria-hidden='true' /> Resume
            </Button>
          )}
          {!isIdle && (
            <Button variant='secondary' onClick={resetFocus}>
              <RotateCcw className='h-4 w-4' aria-hidden='true' /> {isBreak ? 'Skip break' : 'Reset'}
            </Button>
          )}
        </div>
      </div>
    </>
  );
};

export default FocusPopover;
