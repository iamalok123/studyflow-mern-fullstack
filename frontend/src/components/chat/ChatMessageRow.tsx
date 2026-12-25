import React, { memo, useCallback } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import type { ICitation } from '../../types/models';
import CopyButton from '../ai/CopyButton';
import StreamStatus from '../ai/StreamStatus';
import type { LiveAnswer } from '../ai/liveAnswer';
import { PageLinkContext } from '../ai/markdown/pageLinkContext';
import { useLiveState } from '../ai/useAnswerStream';
import MarkdownRenderer from '../common/MarkdownRenderer';
import SourceChips from './SourceChips';
import type { ChatMessage } from './useChatStream';

const timeFormat = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit' });
const NO_CITATIONS: ICitation[] = [];

export interface AnswerOptions {
  subject: string;
  showTitles: boolean;
  /** Finds where an inline "(Page 4)" leads, or undefined when that page can't be opened. */
  findPage: (page: number, citations: ICitation[]) => ICitation | undefined;
  onOpenSource: (citation: ICitation) => void;
}

interface AnswerProps {
  message: ChatMessage;
  /** Set only for the answer being written. Every other row gets null and never re-renders meanwhile. */
  live: LiveAnswer | null;
  options: AnswerOptions;
  onRetry: (() => void) | null;
}

export const AnswerRow = memo(({ message, live, options, onRetry }: AnswerProps) => {
  const liveState = useLiveState(live);
  const text = liveState ? liveState.text : message.content;
  const citations = (liveState ? liveState.citations : message.citations) ?? NO_CITATIONS;
  const { findPage, onOpenSource } = options;

  const resolvePage = useCallback(
    (page: number) => {
      const citation = findPage(page, citations);
      return citation ? () => onOpenSource(citation) : null;
    },
    [findPage, onOpenSource, citations]
  );

  return (
    <article className="flex gap-3" aria-label="Answer" aria-busy={Boolean(liveState)}>
      <span className="mt-0.5 hidden h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-700 text-white sm:grid" aria-hidden="true">
        <Sparkles className="h-4 w-4" />
      </span>
      <div className="min-w-0 max-w-[68ch] flex-1">
        <PageLinkContext value={resolvePage}>
          <MarkdownRenderer content={text} isStreaming={Boolean(liveState)} />
        </PageLinkContext>

        {liveState ? (
          <div className={text ? 'mt-2' : ''}>
            <StreamStatus stage={liveState.stage} sourceCount={citations.length} subject={options.subject} />
          </div>
        ) : (
          <>
            {message.outcome === 'stopped' && <p className="mt-2 text-sm font-semibold text-slate-600">Generation stopped.</p>}
            {(message.outcome === 'error' || !text) && message.outcome !== 'stopped' && (
              <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-800" role="alert">
                {message.error || 'No response was received from the server. Please try asking again.'}
              </p>
            )}
            {citations.length > 0 && text && (
              <div className="mt-4">
                <SourceChips citations={citations} showTitles={options.showTitles} onOpen={onOpenSource} />
              </div>
            )}
            <div className="mt-1 -ml-2.5 flex flex-wrap items-center text-slate-600">
              {text && <CopyButton text={text} label="Copy answer" className="hover:bg-slate-100 hover:text-slate-950" />}
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold hover:bg-slate-100 hover:text-slate-950"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
              )}
              {message.timestamp && <time className="px-2.5 text-xs">{timeFormat.format(new Date(message.timestamp))}</time>}
            </div>
          </>
        )}
      </div>
    </article>
  );
});
AnswerRow.displayName = 'AnswerRow';

export const QuestionRow = memo(({ message }: { message: ChatMessage }) => (
  <article className="flex justify-end" aria-label="You asked">
    <p
      title={message.timestamp && timeFormat.format(new Date(message.timestamp))}
      className="max-w-[85%] rounded-2xl rounded-br-md bg-slate-900 px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap text-white wrap-anywhere sm:max-w-[70%]"
    >
      {message.content}
    </p>
  </article>
));
QuestionRow.displayName = 'QuestionRow';
