import { useCallback, useEffect, useSyncExternalStore } from 'react';
import toast from 'react-hot-toast';
import { invalidate } from '../../lib/resource';
import { errorMessage } from '../../lib/format';
import progressService from '../../services/progressService';
import { CompletedPhase, finishPhaseIfDue, FocusState, phaseMs } from './focusTimer';

const currentSecond = () => Math.floor(Date.now() / 1000);

/** Seconds left in the current phase. Re-renders the caller each second, and only while running. */
export const useSecondsLeft = (state: FocusState) => {
  const running = state.status === 'running';
  const subscribe = useCallback(
    (notify: () => void) => {
      if (!running) return () => {};
      const timer = setInterval(notify, 500);
      return () => clearInterval(timer);
    },
    [running]
  );
  const now = useSyncExternalStore(subscribe, currentSecond);
  const total = phaseMs(state) / 1000;
  if (state.status === 'idle') return total;
  if (state.status === 'paused') return Math.ceil(state.remainingMs / 1000);
  return Math.min(total, Math.max(0, Math.ceil(state.endsAt / 1000) - now));
};

const announce = async ({ phase, minutes, breakMinutes }: CompletedPhase) => {
  if (phase === 'break') {
    toast('Break is over. Ready for another round?');
    return;
  }
  try {
    await progressService.logFocusSession(minutes);
    toast.success(`${minutes} minutes of focus logged. Take ${breakMinutes}.`);
    invalidate('dashboard');
  } catch (error) {
    toast.error(errorMessage(error, 'Focus session finished, but it could not be saved'));
  }
};

/**
 * Finishes the running phase when its time comes, including one that ended while the app was closed.
 * It follows the wall clock because long timeouts stop counting while a laptop sleeps.
 */
export const useFocusCompletion = ({ status, endsAt }: FocusState, secondsLeft: number) => {
  const isDue = status === 'running' && secondsLeft === 0;
  useEffect(() => {
    if (isDue) finishPhaseIfDue(announce);
  }, [isDue, endsAt]);
};

export const formatClock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
