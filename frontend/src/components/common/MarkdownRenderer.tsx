import React, { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { completePartial } from '../ai/markdown/completePartial';
import { markdownComponents } from '../ai/markdown/markdownComponents';
import { isPartialSource, markSource, normalizeBlock } from '../ai/markdown/normalize';
import { remarkCaret, remarkPageLinks } from '../ai/markdown/remarkPageLinks';
import { splitBlocks } from '../ai/markdown/splitBlocks';

const PLUGINS = [remarkGfm, remarkPageLinks];
const LIVE_PLUGINS = [...PLUGINS, remarkCaret];

interface BlockProps {
  text: string;
  hasFence: boolean;
  isLive: boolean;
}

/** Memoised on its text: while an answer streams, only the last block is parsed again. */
const Block = memo(({ text, hasFence, isLive }: BlockProps) => (
  <ReactMarkdown remarkPlugins={isLive ? LIVE_PLUGINS : PLUGINS} components={markdownComponents}>
    {/* Unfenced code is only recognised once the block is finished, since a fence may still follow. */}
    {isLive ? normalizeBlock(completePartial(text), true) : normalizeBlock(text, hasFence)}
  </ReactMarkdown>
));
Block.displayName = 'MarkdownBlock';

interface MarkdownRendererProps {
  content: unknown;
  /** The text is still being written: close unfinished syntax and show a caret. */
  isStreaming?: boolean;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, isStreaming = false }) => {
  const text = content ? String(content) : '';
  if (!text.trim() || (isStreaming && isPartialSource(text))) return null;

  const blocks = splitBlocks(markSource(text));
  const hasFence = text.includes('```');

  return (
    <div className="text-[15px] leading-[1.7] text-slate-800 wrap-break-word [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      {blocks.map((block, index) => (
        <Block key={index} text={block} hasFence={hasFence} isLive={isStreaming && index === blocks.length - 1} />
      ))}
    </div>
  );
};

export default MarkdownRenderer;
