import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'studyflow:focus';
const MINUTE = 60_000;
/** A session that ended this long ago was abandoned, so it is dropped instead of logged. */
const ABANDONED_MS = 12 * 60 * MINUTE;

export const PRESETS = [
  { focus: 15, rest: 5 },
  { focus: 25, rest: 5 },
  { focus: 50, rest: 10 },
];

export type Phase = 'focus' | 'break';

export interface FocusState {
  phase: Phase;
  status: 'idle' | 'running' | 'paused';
  /** Length of the focus block the user picked. */
  focusMinutes: number;
  /** Wall-clock end while running, so sleep, throttling and reloads cannot make it drift. */
  endsAt: number;
  /** Time left while paused. */
  remainingMs: number;
  /** Whose session this is: another account on the same browser must not inherit it. */
  userId: string | null;
}

const idle = (focusMinutes = 25): FocusState => ({
  phase: 'focus', status: 'idle', focusMinutes, endsAt: 0, remainingMs: 0, userId: null,
});

const currentUserId = (): string | null => {
  try {
    return JSON.parse(localStorage.getItem('user') ?? 'null')?._id ?? null;
  } catch {
    return null;
  }
};

const read = (): FocusState => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as FocusState | null;
    if (!saved || !PRESETS.some((preset) => preset.focus === saved.focusMinutes)) return idle();
    if (saved.status !== 'idle' && saved.userId !== currentUserId()) return idle();
    return { ...idle(), ...saved };
  } catch {
    return idle();
  }
};

let state = read();
const listeners = new Set<() => void>();

const publish = (next: FocusState) => {
  state = next;
  listeners.forEach((notify) => notify());
};

const save = (next: FocusState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked or full; the timer still works until the tab closes.
  }
  publish(next);
};

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === 'user' || event.key === null) publish(read());
});

const restMinutes = (focusMinutes: number) => PRESETS.find((preset) => preset.focus === focusMinutes)?.rest ?? 5;
export const phaseMs = ({ phase, focusMinutes }: FocusState) =>
  (phase === 'focus' ? focusMinutes : restMinutes(focusMinutes)) * MINUTE;

export const getFocusState = () => state;

export const choosePreset = (focusMinutes: number) => save(idle(focusMinutes));

export const startFocus = () => {
  const base = state.status === 'idle' ? state : idle(state.focusMinutes);
  save({ ...base, status: 'running', endsAt: Date.now() + phaseMs(base), userId: currentUserId() });
};

export const pauseFocus = () => {
  if (state.status !== 'running') return;
  save({ ...state, status: 'paused', remainingMs: Math.max(0, state.endsAt - Date.now()), endsAt: 0 });
};

export const resumeFocus = () => {
  if (state.status !== 'paused') return;
  save({ ...state, status: 'running', endsAt: Date.now() + state.remainingMs, remainingMs: 0 });
};

export const resetFocus = () => save(idle(state.focusMinutes));

export const clearFocus = () => {
  localStorage.removeItem(STORAGE_KEY);
  publish(idle());
};

export interface CompletedPhase {
  phase: Phase;
  minutes: number;
  breakMinutes: number;
}

/**
 * Move on from a phase whose time is up. Returns it only to the caller that made the change, so exactly
 * one tab logs the session. Storage is read again because another tab may have moved on already.
 */
const claimFinishedPhase = (): CompletedPhase | null => {
  const latest = read();
  const now = Date.now();
  if (latest.status !== 'running' || latest.endsAt > now) {
    publish(latest);
    return null;
  }

  const late = now - latest.endsAt;
  const next = idle(latest.focusMinutes);
  const breakMinutes = restMinutes(latest.focusMinutes);
  if (latest.phase === 'focus' && late < breakMinutes * MINUTE) {
    save({ ...next, phase: 'break', status: 'running', endsAt: latest.endsAt + breakMinutes * MINUTE, userId: latest.userId });
  } else {
    save(next);
  }
  return late < ABANDONED_MS ? { phase: latest.phase, minutes: latest.focusMinutes, breakMinutes } : null;
};

/**
 * `onFinished` runs while the lock is still held. That gives the new state time to reach the other tabs'
 * copy of localStorage before one of them may look.
 */
export const finishPhaseIfDue = async (onFinished: (finished: CompletedPhase) => Promise<void> | void) => {
  const run = async () => {
    const finished = claimFinishedPhase();
    if (finished) await onFinished(finished);
  };
  if (navigator.locks) await navigator.locks.request(STORAGE_KEY, run);
  else await run();
};

export const useFocusState = () =>
  useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    getFocusState
  );
