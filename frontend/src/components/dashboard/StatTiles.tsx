import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, BrainCircuit, FileText, LucideIcon, Timer } from 'lucide-react';
import { formatMinutes } from '../../lib/format';
import type { IDashboard } from '../../types/models';
import { preloadOnIntent } from '../layout/preloadOnIntent';
import AnimatedNumber from '../ui/AnimatedNumber';

interface Tile {
  label: string;
  value: number;
  detail: string;
  /** Share done, 0 to 1. Left out where there is nothing to complete. */
  share?: number;
  icon: LucideIcon;
  path?: string;
  colors: { icon: string; bar: string };
}

const COLORS = {
  doc: { icon: 'bg-emerald-50 text-doc', bar: 'bg-doc' },
  card: { icon: 'bg-indigo-50 text-deck', bar: 'bg-deck' },
  quiz: { icon: 'bg-amber-50 text-quiz', bar: 'bg-quiz' },
  focus: { icon: 'bg-pink-50 text-focus', bar: 'bg-focus' },
};

const progress = (done: number | undefined, total: number, word: string) =>
  total > 0 && done !== undefined ? { detail: `${done} of ${total} ${word}`, share: Math.min(1, done / total) } : { detail: total ? 'View all' : 'None yet' };

const toTiles = ({ overview, focus }: IDashboard): Tile[] => {
  const tiles: Tile[] = [
    { label: 'Total Documents', value: overview.totalDocuments ?? 0, detail: overview.totalDocuments ? 'In your library' : 'None yet', icon: FileText, path: '/documents', colors: COLORS.doc },
    { label: 'Total Flashcards', value: overview.totalFlashcards ?? 0, ...progress(overview.reviewedFlashcards, overview.totalFlashcards, 'reviewed'), icon: BookOpen, path: '/flashcards', colors: COLORS.card },
    { label: 'Total Quizzes', value: overview.totalQuizzes ?? 0, ...progress(overview.completedQuizzes, overview.totalQuizzes, 'completed'), icon: BrainCircuit, path: '/quizzes', colors: COLORS.quiz },
  ];
  if (focus) {
    tiles.push({ label: 'Focus minutes this week', value: focus.weekMinutes, detail: `${formatMinutes(focus.todayMinutes)} today`, icon: Timer, colors: COLORS.focus });
  }
  return tiles;
};

const TileBody: React.FC<{ tile: Tile }> = ({ tile }) => (
  <>
    <div className='flex items-start justify-between gap-2'>
      <span className='text-sm font-medium leading-snug text-muted-foreground'>{tile.label}</span>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-[rotate] duration-300 ease-out-soft group-hover:-rotate-6 ${tile.colors.icon}`}>
        <tile.icon className='h-5 w-5' strokeWidth={2.25} aria-hidden='true' />
      </span>
    </div>
    <div className='mt-auto pt-3'>
      <AnimatedNumber value={tile.value} className='text-4xl font-bold tracking-tight text-foreground' />
      <p className='mt-1 text-xs font-medium text-muted-foreground'>{tile.detail}</p>
      {/* The track is always there so tiles in a row line up. */}
      <span className={`mt-3 block h-1.5 overflow-hidden rounded-full ${tile.share === undefined ? '' : 'bg-slate-100'}`} aria-hidden='true'>
        {tile.share !== undefined && <span className={`block h-full origin-left rounded-full transition-[scale] duration-700 ${tile.colors.bar}`} style={{ scale: `${tile.share} 1` }} />}
      </span>
    </div>
  </>
);

const StatTiles: React.FC<{ dashboard: IDashboard }> = ({ dashboard }) => {
  const tiles = toTiles(dashboard);
  return (
    <div className={`grid gap-3 sm:gap-5 ${tiles.length === 4 ? 'grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'}`}>
      {tiles.map((tile, index) => {
        const className = 'rise app-panel group flex min-h-40 flex-col p-4 sm:p-5';
        const style = { '--i': index + 1 } as React.CSSProperties;
        return tile.path ? (
          <Link key={tile.label} to={tile.path} {...preloadOnIntent(tile.path)} className={`${className} app-panel-hover`} style={style}>
            <TileBody tile={tile} />
          </Link>
        ) : (
          <div key={tile.label} className={className} style={style}>
            <TileBody tile={tile} />
          </div>
        );
      })}
    </div>
  );
};

export default StatTiles;
