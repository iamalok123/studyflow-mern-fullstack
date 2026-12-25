import React from 'react';
import { BookOpen, PenLine, Search } from 'lucide-react';
import type { StreamStage } from '../../types/models';

interface StreamStatusProps {
  stage: StreamStage;
  sourceCount: number;
  /** What is being searched: "your document", "your workspace". */
  subject: string;
}

const ICONS = { searching: Search, reading: BookOpen, writing: PenLine };

const StreamStatus: React.FC<StreamStatusProps> = ({ stage, sourceCount, subject }) => {
  const Icon = ICONS[stage];
  const label = {
    searching: `Searching ${subject}`,
    reading: sourceCount ? `Reading ${sourceCount} ${sourceCount === 1 ? 'source' : 'sources'}` : `Reading ${subject}`,
    writing: 'Writing',
  }[stage];

  return (
    <div role="status" className="flex h-9 items-center text-sm font-bold">
      <span key={stage} className="rise flex items-center gap-2">
        <Icon className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        <span className="text-shimmer">{label}</span>
      </span>
    </div>
  );
};

export default StreamStatus;
