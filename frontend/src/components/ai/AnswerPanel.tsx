import React from 'react';
import { RefreshCw, Square } from 'lucide-react';
import type { StreamOutcome } from './useAnswerStream';
import { useLiveState } from './useAnswerStream';
import type { LiveAnswer } from './liveAnswer';
import CopyButton from './CopyButton';
import StreamStatus from './StreamStatus';
import { PageLinkContext, ResolvePage } from './markdown/pageLinkContext';
import MarkdownRenderer from '../common/MarkdownRenderer';

interface AnswerPanelProps {
  title: string;
  /** Extra detail beside the title once the answer is ready, such as its date. */
  note?: string;
  text: string;
  outcome?: StreamOutcome;
  error?: string;
  /** Set while the answer is being written. */
  live: LiveAnswer | null;
  subject: string;
  onStop: () => void;
  onRegenerate: () => void;
  resolvePage?: ResolvePage;
}

const ACTION =
  'press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-foreground';

/** A streamed answer shown in place: status, stop, copy and regenerate. */
const AnswerPanel: React.FC<AnswerPanelProps> = ({
  title, note, text: finishedText, outcome, error, live, subject, onStop, onRegenerate, resolvePage,
}) => {
  const liveState = useLiveState(live);
  const text = liveState ? liveState.text : finishedText;

  return (
    <section aria-label={title} aria-busy={Boolean(liveState)} className="app-panel">
      <header className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 border-b border-slate-200/80 px-5 py-2 sm:px-8">
        <div className="min-w-0">
          <h3 className="truncate text-base font-extrabold text-foreground">{title}</h3>
          {note && !liveState && <p className="text-xs font-medium text-slate-600">{note}</p>}
        </div>
        <div className="-mr-2.5 flex items-center">
          {liveState ? (
            <button type="button" onClick={onStop} title="Stop generating response" className={ACTION}>
              <Square className="h-3 w-3 fill-current" aria-hidden="true" />
              Stop
            </button>
          ) : (
            <>
              {text && <CopyButton text={text} label="Copy" className="text-slate-700 hover:bg-slate-100 hover:text-foreground" />}
              <button type="button" onClick={onRegenerate} className={ACTION}>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {outcome === 'error' ? 'Try again' : 'Regenerate'}
              </button>
            </>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-[72ch] px-5 py-6 sm:px-8">
        <PageLinkContext value={resolvePage ?? null}>
          <MarkdownRenderer content={text} isStreaming={Boolean(liveState)} />
        </PageLinkContext>
        {liveState && (
          <div className={text ? 'mt-2' : ''}>
            <StreamStatus stage={liveState.stage} sourceCount={liveState.citations.length} subject={subject} />
          </div>
        )}
        {!liveState && outcome === 'stopped' && (
          <p className={`text-sm font-semibold text-slate-600 ${text ? 'mt-3' : ''}`}>Generation stopped.</p>
        )}
        {!liveState && outcome === 'error' && (
          <p role="alert" className={`rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-800 ${text ? 'mt-3' : ''}`}>
            {error}
          </p>
        )}
      </div>
    </section>
  );
};

export default AnswerPanel;
