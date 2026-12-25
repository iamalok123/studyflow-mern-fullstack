import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { ICitation } from '../../types/models';

const COLLAPSED_COUNT = 6;

interface SourceChipsProps {
  citations: ICitation[];
  showTitles: boolean;
  onOpen: (citation: ICitation) => void;
}

const SourceChips: React.FC<SourceChipsProps> = ({ citations, showTitles, onOpen }) => {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? citations : citations.slice(0, COLLAPSED_COUNT);
  const hiddenCount = citations.length - shown.length;
  const chip = 'press inline-flex h-8 max-w-full cursor-pointer items-center rounded-full border px-3 text-xs font-bold';

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
        <BookOpen className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        Sources:
      </span>
      {shown.map((citation, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onOpen(citation)}
          title={citation.documentTitle ? `Open ${citation.documentTitle}, page ${citation.pageNumber}` : 'Open this page'}
          className={`${chip} border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400 hover:bg-emerald-100`}
        >
          {showTitles && citation.documentTitle && (
            <span className="mr-1 max-w-40 truncate">{citation.documentTitle}</span>
          )}
          <span className="shrink-0">Page {citation.pageNumber}</span>
        </button>
      ))}
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className={`${chip} border-slate-200 bg-white text-slate-700 hover:border-slate-400`}
        >
          +{hiddenCount} more
        </button>
      )}
    </div>
  );
};

export default SourceChips;
