import React from 'react';
import type { IDocumentItem } from '../../types/models';

interface DocumentPickerProps {
  documents: IDocumentItem[];
  selected: string[];
  onChange: (ids: string[]) => void;
}

const DocumentPicker: React.FC<DocumentPickerProps> = ({ documents, selected, onChange }) => (
  <div className='max-h-56 space-y-1.5 overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-slate-50 p-2'>
    {documents.map((item) => {
      const isSelected = selected.includes(item._id);
      return (
        <label
          key={item._id}
          className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors duration-200 ${isSelected ? 'border-emerald-500 bg-emerald-50' : 'border-transparent bg-white hover:border-emerald-300'}`}
        >
          <input
            type='checkbox'
            checked={isSelected}
            onChange={() => onChange(isSelected ? selected.filter((id) => id !== item._id) : [...selected, item._id])}
            className='h-4.5 w-4.5 shrink-0 accent-emerald-700'
          />
          <span className='min-w-0'>
            <span className='block truncate text-sm font-bold text-slate-900'>{item.title}</span>
            <span className='block truncate text-xs text-slate-600'>{item.fileName}</span>
          </span>
        </label>
      );
    })}
  </div>
);

export default DocumentPicker;
