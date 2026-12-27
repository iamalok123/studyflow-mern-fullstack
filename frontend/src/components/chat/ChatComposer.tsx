import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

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
      <div className="flex items-end gap-2 rounded-2xl border border-input bg-card p-1.5 pl-2 shadow-xs transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20">
        <Textarea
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
          className="field-sizing-fixed min-h-10 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-base leading-6 shadow-none focus-visible:ring-0 dark:bg-transparent sm:text-[15px]"
        />
        {isStreaming ? (
          <Button type="button" size="icon" onClick={onStop} title="Stop generating response" aria-label="Stop generating response" className="shrink-0">
            <Square className="pop size-3.5 fill-current" aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" variant="brand" size="icon" disabled={!canSend} title="Send" aria-label="Send" className="shrink-0">
            <ArrowUp className="size-5" strokeWidth={2.5} aria-hidden="true" />
          </Button>
        )}
      </div>
      {text.length > MAX_LENGTH - 200 && (
        <p className="mt-1 text-right text-xs font-medium tabular-nums text-muted-foreground" aria-live="polite">
          {text.length} / {MAX_LENGTH}
        </p>
      )}
    </form>
  );
};

export default ChatComposer;
