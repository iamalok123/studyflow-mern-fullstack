import React, { useContext } from 'react';
import CodeBlock from './CodeBlock';
import { PageLinkContext } from './pageLinkContext';
import { withoutNode } from './withoutNode';

const SAFE_HREF = /^(?:https?:\/\/|mailto:|\/|#)/;

export const SafeLink = ({ href, children, ...props }: any) => {
  const rawHref = typeof href === 'string' ? href.trim() : '';
  const safeHref = SAFE_HREF.test(rawHref) ? rawHref : '#';
  return (
    <a
      href={safeHref}
      className="font-semibold text-emerald-700 underline decoration-emerald-300 underline-offset-2 wrap-anywhere hover:text-emerald-800"
      target={safeHref.startsWith('#') || safeHref.startsWith('/') ? undefined : '_blank'}
      rel="noopener noreferrer"
      {...withoutNode(props)}
    >
      {children}
    </a>
  );
};

export const PageChip = ({ children, 'data-page': page }: any) => {
  const open = useContext(PageLinkContext)?.(Number(page));
  const chip = 'mx-0.5 inline-flex rounded-md bg-emerald-50 px-1.5 text-xs font-bold leading-5 text-emerald-800';
  if (!open) return <span className={chip}>{children}</span>;
  return (
    <button type="button" onClick={open} title="Open this page" className={`${chip} cursor-pointer hover:bg-emerald-100`}>
      {children}
    </button>
  );
};

export const Code = ({ className, children, ...props }: any) => {
  const language = /language-(\w+)/.exec(className || '')?.[1] ?? '';
  const code = String(children).replace(/\n$/, '');
  if (language || code.includes('\n')) return <CodeBlock language={language} code={code} />;
  return (
    <code
      className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-slate-900 wrap-anywhere"
      {...withoutNode(props)}
    >
      {children}
    </code>
  );
};

export const Table = (props: any) => (
  <div className="my-4 overflow-x-auto rounded-xl border border-slate-200">
    <table className="w-full border-collapse text-left text-sm" {...withoutNode(props)} />
  </div>
);
