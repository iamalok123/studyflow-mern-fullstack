import React from 'react';
import CopyButton from '../CopyButton';

const CodeBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => (
  <div className="my-4 overflow-hidden rounded-xl border border-border bg-[#0d1117] text-[#e6edf3]">
    <div className="flex items-center justify-between border-b border-[#30363d] py-1 pl-4 pr-1.5 text-xs">
      <span className="font-bold tracking-wide text-emerald-300">{language || 'code'}</span>
      <CopyButton text={code} label="Copy" className="text-[#c9d1d9] hover:bg-[#21262d] hover:text-[#f0f6fc]" />
    </div>
    <pre className="m-0 overflow-x-auto p-4 text-[13px] leading-6">
      <code className="whitespace-pre font-mono">{code}</code>
    </pre>
  </div>
);

export default CodeBlock;
