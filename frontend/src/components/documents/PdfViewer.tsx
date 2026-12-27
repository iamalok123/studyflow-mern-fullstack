import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { AlertCircle, ChevronLeft, ChevronRight, ExternalLink, FileText, ZoomIn, ZoomOut } from 'lucide-react';
import { Skeleton } from '../ui/Skeleton';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure the PDF worker using local asset bundled via Vite
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

const GAP = 16;
// Fetch only the byte ranges needed for the pages on screen instead of the whole file up front.
const PDF_OPTIONS = { disableAutoFetch: true, disableStream: false };
const MAX_PAGE_WIDTH = 1000;
const A4_RATIO = 1.414;
const TOOL = 'press grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40';

interface PdfViewerProps {
  url: string | null;
  /** Page to open at. */
  page?: number;
  /** Change this to jump to `page` again after the reader has scrolled away. */
  jumpKey?: string;
}

const Notice = ({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children?: React.ReactNode }) => (
  <div className="flex flex-col items-center rounded-xl bg-slate-50 px-6 py-14 text-center">
    <Icon className="mb-3 h-10 w-10 text-slate-500" strokeWidth={1.75} aria-hidden="true" />
    <h3 className="text-lg font-extrabold text-foreground">{title}</h3>
    {children}
  </div>
);

const PdfViewer: React.FC<PdfViewerProps> = ({ url, page, jumpKey }) => {
  const isSafePdfUrl = Boolean(url && (url.startsWith('https://') || url.startsWith('/') || url.startsWith('blob:')));
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [width, setWidth] = useState(0);
  const [scale, setScale] = useState(1);
  const [current, setCurrent] = useState(1);
  const [range, setRange] = useState<[number, number]>([0, 0]);
  // Height divided by width for each page whose size is known; the rest assume page 1's shape.
  const [ratios, setRatios] = useState<Record<number, number>>({});

  const pageWidth = Math.max(0, Math.min(width - GAP * 2, MAX_PAGE_WIDTH)) * scale;
  // Page positions are computed, not measured, so scrolling never has to read layout for each page.
  const tops = useMemo(() => {
    const result = [GAP];
    for (let index = 1; index <= numPages; index++) {
      result.push(result[index - 1] + pageWidth * (ratios[index] ?? ratios[1] ?? A4_RATIO) + GAP);
    }
    return result;
  }, [numPages, pageWidth, ratios]);

  /** Works out which pages are on screen, plus one screen either side. */
  const updateRange = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller?.clientHeight || !numPages) return;
    const { scrollTop, clientHeight } = scroller;
    const pageAt = (y: number) => {
      const next = tops.findIndex((top) => top > y);
      return Math.min(numPages, Math.max(1, next === -1 ? numPages : next));
    };
    const first = pageAt(scrollTop - clientHeight);
    const last = pageAt(scrollTop + clientHeight * 2);
    setRange((previous) => (previous[0] === first && previous[1] === last ? previous : [first, last]));
    setCurrent(pageAt(scrollTop + clientHeight / 3));
  }, [numPages, tops]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const observer = new ResizeObserver(() => {
      if (scroller.clientWidth) setWidth(scroller.clientWidth);
      updateRange();
    });
    observer.observe(scroller);
    scroller.addEventListener('scroll', updateRange, { passive: true });
    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', updateRange);
    };
  }, [updateRange]);

  // Zooming, resizing, or learning a page's real size moves every page: keep the reader at the same spot.
  const previousTops = useRef(tops);
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const before = previousTops.current;
    previousTops.current = tops;
    if (!scroller || before === tops || before.length !== tops.length) return;
    const index = before.findIndex((top) => top > scroller.scrollTop) - 1;
    if (index < 0) return;
    const progress = (scroller.scrollTop - before[index]) / (before[index + 1] - before[index]);
    scroller.scrollTop = tops[index] + progress * (tops[index + 1] - tops[index]);
  }, [tops]);

  const goToPage = (target: number) => {
    const scroller = scrollerRef.current;
    if (scroller && numPages) scroller.scrollTop = tops[Math.min(numPages, Math.max(1, target)) - 1] - GAP / 2;
  };

  // Jump once per request, as soon as the page positions are known.
  const doneJump = useRef<string | null>(null);
  const isReady = numPages > 0 && pageWidth > 0 && ratios[1] !== undefined;
  useEffect(() => {
    const request = `${jumpKey}:${page}`;
    if (!page || !isReady || doneJump.current === request) return;
    doneJump.current = request;
    goToPage(page);
  });

  if (!url) return <Notice icon={FileText} title="No file to show" />;
  if (!isSafePdfUrl || error) {
    return (
      <Notice icon={AlertCircle} title="This PDF couldn't be shown">
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">{error ?? 'Its address is not a trusted one.'}</p>
        {isSafePdfUrl && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="app-primary-action mt-5 h-11">
            Open the original file
          </a>
        )}
      </Notice>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-10rem)] min-h-104 w-full flex-col overflow-hidden bg-slate-100 sm:h-[calc(100dvh-13rem)]">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-white px-2 py-1.5">
        <div className="flex items-center">
          <button type="button" onClick={() => goToPage(current - 1)} disabled={current <= 1} className={TOOL} title="Previous Page">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="px-1 text-sm font-bold whitespace-nowrap tabular-nums text-slate-700">
            {current} / {numPages || '--'}
          </span>
          <button type="button" onClick={() => goToPage(current + 1)} disabled={current >= numPages} className={TOOL} title="Next Page">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
        <div className="flex items-center">
          <button type="button" onClick={() => setScale((value) => Math.max(0.5, value - 0.2))} disabled={scale <= 0.5} className={TOOL} title="Zoom Out">
            <ZoomOut className="h-4.5 w-4.5" />
          </button>
          <span className="w-12 text-center text-xs font-bold tabular-nums text-slate-700">{Math.round(scale * 100)}%</span>
          <button type="button" onClick={() => setScale((value) => Math.min(3, value + 0.2))} disabled={scale >= 3} className={TOOL} title="Zoom In">
            <ZoomIn className="h-4.5 w-4.5" />
          </button>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          title="Open Original"
          className="press inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Open Original</span>
        </a>
      </div>

      <div ref={scrollerRef} className="relative flex-1 overflow-auto [overflow-anchor:none]">
        <Document
          file={url}
          options={PDF_OPTIONS}
          onLoadSuccess={async (pdf) => {
            setNumPages(pdf.numPages);
            const { width: w, height: h } = (await pdf.getPage(1)).getViewport({ scale: 1 });
            setRatios({ 1: h / w });
          }}
          onLoadError={(loadError) => {
            console.error('Failed to load PDF', loadError);
            setError('The file may be too large, damaged, or not reachable from here.');
          }}
          loading={<Skeleton className="mx-auto mt-4 h-[70vh] w-[min(100%-2rem,62rem)] rounded-none" />}
        >
          <div className="relative mx-auto" style={{ width: pageWidth, height: tops[numPages] }}>
            {pageWidth > 0 &&
              Array.from({ length: range[0] ? range[1] - range[0] + 1 : 0 }, (_, offset) => range[0] + offset).map((number) => (
                <div key={number} className="absolute left-0 bg-white shadow-sm" style={{ top: tops[number - 1], width: pageWidth, height: tops[number] - tops[number - 1] - GAP }}>
                  <Page
                    pageNumber={number}
                    width={pageWidth}
                    loading={null}
                    onLoadSuccess={({ originalWidth, originalHeight }) => {
                      const ratio = originalHeight / originalWidth;
                      setRatios((known) => (known[number] === ratio ? known : { ...known, [number]: ratio }));
                    }}
                  />
                </div>
              ))}
          </div>
        </Document>
      </div>
    </div>
  );
};

export default PdfViewer;
