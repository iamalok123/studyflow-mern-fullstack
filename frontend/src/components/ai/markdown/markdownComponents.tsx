import React from 'react';
import { Code, PageChip, SafeLink, Table } from './elements';
import { withoutNode } from './withoutNode';

/** Renders a tag with fixed classes. */
const styled = (Tag: any, className: string) => {
  const Styled = (props: any) => <Tag className={className} {...withoutNode(props)} />;
  Styled.displayName = `Markdown(${Tag})`;
  return Styled;
};

export const markdownComponents: any = {
  h1: styled('h1', 'mt-6 mb-2 text-xl font-black text-slate-950'),
  h2: styled('h2', 'mt-6 mb-2 text-lg font-extrabold text-slate-950'),
  h3: styled('h3', 'mt-5 mb-1.5 text-base font-extrabold text-slate-950'),
  h4: styled('h4', 'mt-4 mb-1 text-[15px] font-bold text-slate-900'),
  p: styled('p', 'my-3'),
  a: SafeLink,
  ul: styled('ul', 'my-3 ml-5 list-outside list-disc space-y-1.5 marker:text-emerald-600'),
  ol: styled('ol', 'my-3 ml-5 list-outside list-decimal space-y-1.5 marker:font-bold marker:text-slate-500'),
  li: styled('li', 'pl-1 [&>p]:my-1'),
  strong: styled('strong', 'font-bold text-slate-950'),
  em: styled('em', 'italic'),
  blockquote: styled('blockquote', 'my-3 rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-950 [&>p]:my-0.5'),
  table: Table,
  thead: styled('thead', 'border-b border-slate-200 bg-slate-50 text-slate-950'),
  tbody: styled('tbody', 'divide-y divide-slate-100 bg-white'),
  th: styled('th', 'px-3.5 py-2.5 font-bold'),
  td: styled('td', 'px-3.5 py-2.5 align-top'),
  hr: styled('hr', 'my-6 border-slate-200'),
  code: Code,
  // CodeBlock brings its own <pre>.
  pre: styled('div', ''),
  button: PageChip,
};
