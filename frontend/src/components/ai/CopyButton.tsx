import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
  text: string;
  label: string;
  className?: string;
}

const CopyButton: React.FC<CopyButtonProps> = ({ text, label, className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy: ', error);
    }
  };

  const Icon = copied ? Check : Copy;
  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold ${className}`}
    >
      <Icon key={String(copied)} className={`h-3.5 w-3.5 ${copied ? 'pop' : ''}`} aria-hidden="true" />
      {copied ? 'Copied' : label}
    </button>
  );
};

export default CopyButton;
