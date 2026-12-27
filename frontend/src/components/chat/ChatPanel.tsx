import React from 'react';
import { ArrowDown, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '../ui/Skeleton';
import ChatComposer from './ChatComposer';
import { AnswerOptions, AnswerRow, QuestionRow } from './ChatMessageRow';
import { ChatSource, useChatStream } from './useChatStream';
import { useStickToBottom } from './useStickToBottom';

const FOLLOW_UPS = ['Explain it more simply', 'Give me an example', 'Quiz me on this'];
// Older rows skip layout and paint while off screen. Browsers without scroll anchoring would jump, so they opt out.
const OFFSCREEN =
  'supports-[overflow-anchor:auto]:[content-visibility:auto] supports-[overflow-anchor:auto]:[contain-intrinsic-size:auto_240px]';
const RECENT_ROWS = 4;

interface ChatPanelProps {
  source: ChatSource;
  /** Must keep the same identity between renders, or every message re-renders. */
  answerOptions: AnswerOptions;
  placeholder: string;
  intro: string;
  starters: string[];
}

const ChatSkeleton = () => (
  <div className="space-y-6" role="status" aria-label="Loading conversation">
    <Skeleton className="ml-auto h-11 w-3/5 rounded-2xl" />
    <div className="space-y-2.5 sm:ml-10">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-2/3" />
    </div>
    <Skeleton className="ml-auto h-11 w-2/5 rounded-2xl" />
  </div>
);

const PromptChips = ({ prompts, onPick }: { prompts: string[]; onPick: (prompt: string) => void }) => (
  <>
    {prompts.map((prompt, index) => (
      <Button
        key={prompt}
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onPick(prompt)}
        style={{ '--i': index } as React.CSSProperties}
        className="rise h-auto min-h-9 rounded-full px-3.5 py-1.5 text-left font-medium whitespace-normal"
      >
        {prompt}
      </Button>
    ))}
  </>
);

const ChatPanel: React.FC<ChatPanelProps> = ({ source, answerOptions, placeholder, intro, starters }) => {
  const { messages, isLoading, historyFailed, isStreaming, live, send, stop, retry } = useChatStream(source);
  const { scrollerRef, contentRef, isFollowing, jumpToBottom } = useStickToBottom();
  const last = messages[messages.length - 1];

  const ask = (question: string) => {
    jumpToBottom();
    send(question);
  };
  const handleRetry = () => {
    jumpToBottom();
    retry();
  };

  return (
    <section
      aria-label="Chat"
      className="app-panel flex h-[calc(100dvh-20rem)] min-h-96 w-full flex-col overflow-hidden"
    >
      <div className="relative min-h-0 flex-1">
        <div ref={scrollerRef} className="h-full overflow-x-hidden overflow-y-auto overscroll-contain px-4 sm:px-6">
          <div ref={contentRef} className="mx-auto flex min-h-full max-w-3xl flex-col gap-6 py-6">
            {isLoading && <ChatSkeleton />}

            {!isLoading && messages.length === 0 && (
              <div className="m-auto max-w-lg py-6 text-center">
                <span className="pop mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <Sparkles className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="text-xl font-semibold text-foreground">Start a conversation</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{intro}</p>
                {historyFailed && (
                  <p className="mt-2 text-sm font-semibold text-amber-800">Earlier messages couldn't be loaded.</p>
                )}
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <PromptChips prompts={starters} onPick={ask} />
                </div>
              </div>
            )}

            {messages.map((message, index) => {
              const isLast = index === messages.length - 1;
              return (
                <div key={index} className={index < messages.length - RECENT_ROWS ? OFFSCREEN : undefined}>
                  {message.role === 'user' ? (
                    <QuestionRow message={message} />
                  ) : (
                    <AnswerRow
                      message={message}
                      live={message.isLive ? live : null}
                      options={answerOptions}
                      onRetry={isLast && message.outcome && message.outcome !== 'done' ? handleRetry : null}
                    />
                  )}
                </div>
              );
            })}

            {last?.role === 'assistant' && last.content && !last.isLive && !last.error && last.outcome !== 'stopped' && (
              <div className="flex flex-wrap gap-2 sm:pl-10">
                <PromptChips prompts={FOLLOW_UPS} onPick={ask} />
              </div>
            )}
          </div>
        </div>

        {!isFollowing && messages.length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <Button type="button" size="sm" onClick={jumpToBottom} className="pop pointer-events-auto rounded-full px-4 shadow-lg">
              <ArrowDown aria-hidden="true" />
              Jump to latest
            </Button>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-border bg-secondary/40 px-3 py-3 sm:px-6">
        <ChatComposer placeholder={placeholder} isStreaming={isStreaming} disabled={isLoading} onSend={ask} onStop={stop} />
      </div>
    </section>
  );
};

export default ChatPanel;
