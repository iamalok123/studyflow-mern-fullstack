import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';

/** The API rejects longer questions. */
const MAX_LENGTH = 1000;
const MAX_HEIGHT_PX = 160;

interface ChatComposerProps {
  placeholder: string;
  isStreaming: boolean;
  disabled: boolean;
  onSend: (question: string) => void;
  onStop: () => void;
}

const ChatComposer: React.FC<ChatComposerProps> = ({ placeholder, isStreaming, disabled, onSend, onStop }) => {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canSend = Boolean(text.trim()) && !isStreaming && !disabled;

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, MAX_HEIGHT_PX)}px`;
  }, [text]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // While an input method is composing (Hindi, Japanese...), Enter picks a word. Safari reports that as keyCode 229.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl">
      <div className="flex items-end gap-2 rounded-2xl border-2 border-slate-200 bg-white p-1.5 pl-4 transition-colors focus-within:border-emerald-600">
        <textarea
          ref={inputRef}
          rows={1}
          value={text}
          maxLength={MAX_LENGTH}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          enterKeyHint="send"
          // 16px stops iOS from zooming the page when the field is focused.
          className="min-h-10 flex-1 resize-none bg-transparent py-2 text-base leading-6 text-slate-900 outline-none placeholder:text-slate-500 sm:text-[15px]"
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            title="Stop generating response"
            aria-label="Stop generating response"
            className="press grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-slate-950 text-white hover:bg-slate-800"
          >
            <Square className="pop h-3.5 w-3.5 fill-current" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canSend}
            title="Send"
            aria-label="Send"
            className="press grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          >
            <ArrowUp className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
          </button>
        )}
      </div>
      {text.length > MAX_LENGTH - 200 && (
        <p className="mt-1 text-right text-xs font-semibold tabular-nums text-slate-600" aria-live="polite">
          {text.length} / {MAX_LENGTH}
        </p>
      )}
    </form>
  );
};

export default ChatComposer;
