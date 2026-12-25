import { useCallback, useEffect, useRef, useState } from 'react';
import type { IChatMessage } from '../../types/models';
import { StreamHandlers, StreamOutcome, useAnswerStream } from '../ai/useAnswerStream';

export interface ChatMessage extends IChatMessage {
  outcome?: StreamOutcome;
  error?: string;
  isLive?: boolean;
}

const LIVE_PLACEHOLDER: ChatMessage = { role: 'assistant', content: '', isLive: true };

export interface ChatSource {
  loadHistory: () => Promise<IChatMessage[] | undefined>;
  ask: (question: string, handlers: StreamHandlers) => Promise<void>;
}

/**
 * Conversation state for document and workspace chat. While an answer streams, the last message is an
 * empty placeholder and its text lives in `live`, so `messages` changes only on send and on finish.
 * `source` is read once: give the component a new key to switch conversations.
 */
export const useChatStream = (source: ChatSource) => {
  const [{ loadHistory, ask }] = useState(source);
  const { live, isStreaming, run, stop } = useAnswerStream();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [historyFailed, setHistoryFailed] = useState(false);
  const lastQuestion = useRef('');

  useEffect(() => {
    let isMounted = true;
    loadHistory()
      .then((history) => isMounted && setMessages(history ?? []))
      .catch((error) => {
        console.error('Failed to load chat history: ', error);
        if (isMounted) setHistoryFailed(true);
      })
      .finally(() => isMounted && setIsLoading(false));
    return () => {
      isMounted = false;
    };
  }, [loadHistory]);

  const answer = useCallback(
    async (question: string, addPlaceholder: (current: ChatMessage[]) => ChatMessage[]) => {
      const finished = run((handlers) => ask(question, handlers));
      if (!finished) return;
      lastQuestion.current = question;
      setMessages(addPlaceholder);
      const { text, citations, outcome, error } = await finished;
      setMessages((current) => [
        ...current.slice(0, -1),
        { role: 'assistant', content: text, citations, outcome, error, timestamp: new Date().toISOString() },
      ]);
    },
    [ask, run]
  );

  const send = useCallback(
    (question: string) =>
      answer(question, (current) => [
        ...current,
        { role: 'user', content: question, timestamp: new Date().toISOString() },
        LIVE_PLACEHOLDER,
      ]),
    [answer]
  );

  const retry = useCallback(
    () => answer(lastQuestion.current, (current) => [...current.slice(0, -1), LIVE_PLACEHOLDER]),
    [answer]
  );

  return { messages, isLoading, historyFailed, isStreaming, live, send, stop, retry };
};
