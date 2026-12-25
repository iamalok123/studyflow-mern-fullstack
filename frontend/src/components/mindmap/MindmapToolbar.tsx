import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileCode, FileImage, FileJson, Loader2, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import type { ExportFormat } from './useMindmapExport';

interface MindmapToolbarProps {
  isExporting: boolean;
  onExport: (format: ExportFormat) => void;
  onFit: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

const FORMATS = [
  { format: 'png', label: 'Export as PNG (Image)', icon: FileImage },
  { format: 'svg', label: 'Export as SVG (Vector)', icon: FileCode },
  { format: 'json', label: 'Export as JSON (Data)', icon: FileJson },
] as const;

const MindmapToolbar: React.FC<MindmapToolbarProps> = ({ isExporting, onExport, onFit, onZoomIn, onZoomOut }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  const zoomControls = [
    { title: 'Center and fit to view (Key: 0)', icon: Maximize2, onClick: onFit },
    { title: 'Zoom In (Key: +)', icon: ZoomIn, onClick: onZoomIn },
    { title: 'Zoom Out (Key: -)', icon: ZoomOut, onClick: onZoomOut },
  ];

  return (
    <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          disabled={isExporting}
          title="Export Mindmap"
          aria-expanded={isOpen}
          className="press flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 shadow-sm hover:text-emerald-700 disabled:opacity-50"
        >
          {isExporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          {isExporting ? 'Exporting...' : 'Export'}
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
        {isOpen && (
          <div className="animate-in fade-in zoom-in-95 absolute right-0 z-30 mt-2 w-52 origin-top-right rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg duration-150">
            {FORMATS.map(({ format, label, icon: Icon }) => (
              <button
                key={format}
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onExport(format);
                }}
                className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 px-3.5 text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <Icon className="h-4 w-4 text-emerald-600" />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex divide-x divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {zoomControls.map(({ title, icon: Icon, onClick }) => (
          <button
            key={title}
            type="button"
            onClick={onClick}
            title={title}
            className="grid h-9 w-9 cursor-pointer place-items-center text-slate-600 hover:bg-slate-50 hover:text-slate-950"
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default MindmapToolbar;
