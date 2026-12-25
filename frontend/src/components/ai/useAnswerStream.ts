import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ICitation, StreamStage } from '../../types/models';
import { errorMessage } from '../../lib/format';
import { createLiveAnswer, LiveAnswer, LiveState } from './liveAnswer';

export interface StreamHandlers {
  onChunk: (text: string) => void;
  onCitations: (citations: ICitation[]) => void;
  onStatus: (stage: StreamStage) => void;
  signal: AbortSignal;
}

export type StreamRequest = (handlers: StreamHandlers) => Promise<void>;
export type StreamOutcome = 'done' | 'stopped' | 'error';

export interface FinishedAnswer {
  text: string;
  citations: ICitation[];
  outcome: StreamOutcome;
  error?: string;
}

const NO_ANSWER = 'No response was received from the server. Please try asking again.';

/** Runs one streamed answer at a time. The text lives in `live`; this hook only re-renders on start and finish. */
export const useAnswerStream = () => {
  const [live] = useState(createLiveAnswer);
  const [isStreaming, setIsStreaming] = useState(false);
  const stopCurrent = useRef<((outcome: StreamOutcome) => void) | null>(null);

  const run = useCallback(
    (request: StreamRequest): Promise<FinishedAnswer> | null => {
      if (stopCurrent.current) return null;

      return new Promise((resolve) => {
        const controller = new AbortController();
        const isCurrent = () => !controller.signal.aborted;

        const settle = (outcome: StreamOutcome, error?: string) => {
          if (stopCurrent.current !== settle) return;
          stopCurrent.current = null;
          // Abort first, so anything still in flight can't write into the next answer.
          controller.abort();
          const { text, citations } = live.finish();
          setIsStreaming(false);
          if (outcome === 'done' && !text.trim()) resolve({ text: '', citations, outcome: 'error', error: NO_ANSWER });
          else resolve({ text, citations, outcome, error });
        };

        stopCurrent.current = settle;
        live.start();
        setIsStreaming(true);
        request({
          onChunk: (text) => isCurrent() && live.push(text),
          onCitations: (citations) => isCurrent() && live.setCitations(citations),
          onStatus: (stage) => isCurrent() && live.setStage(stage),
          signal: controller.signal,
        }).then(
          () => settle('done'),
          (error) => {
            if (isCurrent()) console.error('AI stream failed: ', error);
            settle('error', errorMessage(error, 'Something went wrong while writing this answer.'));
          }
        );
      });
    },
    [live]
  );

  const stop = useCallback(() => stopCurrent.current?.('stopped'), []);
  useEffect(() => stop, [stop]);

  return { live, isStreaming, run, stop };
};

const subscribeToNothing = () => () => {};

/** The answer's current state, or null when it isn't the one being written. */
export const useLiveState = (live: LiveAnswer | null): LiveState | null =>
  useSyncExternalStore(live?.subscribe ?? subscribeToNothing, () => live?.getSnapshot() ?? null);
