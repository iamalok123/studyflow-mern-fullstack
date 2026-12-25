import type { ICitation, StreamStage } from '../../types/models';

export interface LiveState {
  text: string;
  citations: ICitation[];
  stage: StreamStage;
}

const EMPTY: LiveState = { text: '', citations: [], stage: 'searching' };
const STAGES: StreamStage[] = ['searching', 'reading', 'writing'];
/** The backlog is revealed over about this long, so bursts look even and the text is never far behind. */
const CATCH_UP_MS = 220;
const MIN_CHARS_PER_MS = 0.06;

/**
 * Holds the answer being written, outside React. Tokens are buffered and shown at most once per frame,
 * and only components subscribed to this store re-render.
 */
export const createLiveAnswer = () => {
  let state = EMPTY;
  let received = '';
  let frame = 0;
  let lastFrameAt = 0;
  const listeners = new Set<() => void>();

  const publish = (next: Partial<LiveState>) => {
    state = { ...state, ...next };
    listeners.forEach((notify) => notify());
  };

  const cancelFrame = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const flush = () => {
    cancelFrame();
    if (state.text !== received) publish({ text: received });
  };

  const tick = (now: number) => {
    frame = 0;
    const elapsed = Math.min(100, Math.max(8, now - lastFrameAt));
    lastFrameAt = now;
    const backlog = received.length - state.text.length;
    const step = Math.ceil(Math.max(elapsed * MIN_CHARS_PER_MS, (backlog * elapsed) / CATCH_UP_MS));
    let end = Math.min(received.length, state.text.length + step);
    // Never cut an emoji or other surrogate pair in half.
    if (/[\uD800-\uDBFF]/.test(received[end - 1])) end = Math.min(received.length, end + 1);
    if (end < received.length) schedule();
    publish({ text: received.slice(0, end) });
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  // Frames stop in a hidden tab, so show everything received so far instead of waiting for one.
  const handleVisibility = () => {
    if (document.hidden) flush();
  };

  /** Stages only move forward, whether the server announces them or they are inferred from the data. */
  const setStage = (stage: StreamStage) => {
    if (STAGES.indexOf(stage) > STAGES.indexOf(state.stage)) publish({ stage });
  };

  return {
    subscribe: (notify: () => void) => {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
    getSnapshot: () => state,
    start: () => {
      cancelFrame();
      received = '';
      lastFrameAt = 0;
      publish(EMPTY);
      document.addEventListener('visibilitychange', handleVisibility);
    },
    push: (text: string) => {
      received += text;
      setStage('writing');
      if (document.hidden) flush();
      else schedule();
    },
    setCitations: (citations: ICitation[]) => {
      publish({ citations });
      setStage('reading');
    },
    setStage,
    /** Shows whatever is left and returns the complete answer. */
    finish: (): LiveState => {
      document.removeEventListener('visibilitychange', handleVisibility);
      flush();
      return state;
    },
  };
};

export type LiveAnswer = ReturnType<typeof createLiveAnswer>;
