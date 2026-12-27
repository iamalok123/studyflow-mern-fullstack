import { Check, FileText, Flame, Layers, StickyNote } from 'lucide-react';
import { cn } from '@/lib/utils';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const SYMBOLS = [
  { text: 'π', className: 'top-[4%] left-[2%] text-3xl', drift: '8s' },
  { text: 'Σ', className: 'top-[46%] -left-[3%] text-2xl', drift: '11s' },
  { text: 'H₂O', className: 'bottom-[2%] left-[38%] text-lg', drift: '10s' },
  { text: 'λ', className: 'top-[2%] right-[34%] text-2xl', drift: '12s' },
  { text: 'A+', className: 'right-[1%] bottom-[34%] text-xl', drift: '9s' },
];
const RING = 2 * Math.PI * 42;

/**
 * A study desk drawn in markup: a notes page being highlighted, a flashcard that flips,
 * a mastery ring and a streak. Decorative, so hidden from screen readers.
 */
const StudyScene = ({ className, compact = false }: { className?: string; compact?: boolean }) => (
  <div className={cn('relative mx-auto w-full max-w-xl', compact ? 'h-[26rem]' : 'h-[27rem] sm:h-[32rem]', className)} aria-hidden='true'>
    {SYMBOLS.map((symbol, index) => (
      <span key={symbol.text} className={cn('drift absolute font-heading font-medium text-emerald-600/40 select-none', symbol.className)} style={{ '--drift': symbol.drift, animationDelay: `${index * -1.7}s` } as React.CSSProperties}>
        {symbol.text}
      </span>
    ))}

    {/* Notes page */}
    <div className='rise absolute top-[7%] left-[4%] w-[74%] -rotate-2 rounded-2xl border border-border bg-card p-5 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.35)] sm:p-6' style={{ animationDelay: '150ms' }}>
      <div className='flex items-center justify-between text-xs font-medium text-muted-foreground'>
        <span className='flex items-center gap-1.5'><FileText className='h-3.5 w-3.5 text-emerald-600' /> Cell Biology · Ch. 4</span>
        <span>p. 12</span>
      </div>
      <p className='mt-4 text-[15px] font-semibold text-foreground sm:text-base'>Cellular respiration</p>
      <div className='mt-3 grid gap-2.5 text-[13px] leading-6 text-muted-foreground sm:text-sm'>
        <span className='h-2 w-full rounded-full bg-muted' />
        <span className='h-2 w-11/12 rounded-full bg-muted' />
        <p className='text-foreground'><span className='highlight-sweep rounded-sm px-0.5'>Mitochondria make most of the cell's ATP.</span></p>
        <span className='h-2 w-10/12 rounded-full bg-muted' />
        <span className='h-2 w-9/12 rounded-full bg-muted' />
        {!compact && <span className='h-2 w-11/12 rounded-full bg-muted' />}
      </div>
      <svg viewBox='0 0 120 20' className='mt-3 h-4 w-28 text-emerald-500' fill='none'>
        <path className='pen-write' pathLength={1} d='M2 14c12-9 20 6 30-2s18-6 26 0 18 4 28-4 16 2 30-2' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' />
      </svg>
    </div>

    {/* Sticky note */}
    <div className='rise float-y absolute top-[3%] left-[52%] rotate-6 rounded-md bg-amber-200 px-3 py-2 text-xs font-semibold text-[#713F12] shadow-md' style={{ animationDelay: '600ms, 1.1s' }}>
      <StickyNote className='mb-0.5 inline h-3.5 w-3.5' /> Likely exam point
    </div>

    {/* Flashcard */}
    <div className='rise absolute top-[30%] right-[2%] h-36 w-52 [perspective:900px] sm:w-56' style={{ animationDelay: '350ms' }}>
      <div className='card-loop relative h-full w-full'>
        <div className='absolute inset-0 flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-xl [backface-visibility:hidden]'>
          <span className='flex items-center gap-1.5 text-[11px] font-semibold text-indigo-600'><Layers className='h-3.5 w-3.5' /> Flashcard 3 / 20</span>
          <p className='text-sm font-semibold text-foreground'>Where does the Krebs cycle happen?</p>
          <span className='text-[11px] text-muted-foreground'>Tap to flip</span>
        </div>
        <div className='absolute inset-0 flex flex-col justify-between rounded-2xl border border-indigo-300/50 bg-indigo-50 p-4 shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)]'>
          <span className='text-[11px] font-semibold text-indigo-600'>Answer</span>
          <p className='text-sm font-semibold text-foreground'>In the mitochondrial matrix.</p>
          <span className='flex gap-1.5 text-[11px] font-semibold'><span className='rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-emerald-700'>Got it</span><span className='rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground'>Again</span></span>
        </div>
      </div>
    </div>

    {/* Mastery ring */}
    <div className='rise absolute bottom-[4%] left-[2%] flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 pr-5 shadow-lg' style={{ animationDelay: '500ms' }}>
      <svg viewBox='0 0 100 100' className='h-14 w-14 -rotate-90'>
        <circle cx='50' cy='50' r='42' fill='none' stroke='var(--muted)' strokeWidth='10' />
        <circle className='ring-fill' cx='50' cy='50' r='42' fill='none' stroke='#10B981' strokeWidth='10' strokeLinecap='round' strokeDasharray={RING} strokeDashoffset={RING * 0.28} style={{ '--ring-len': RING } as React.CSSProperties} />
      </svg>
      <span>
        <span className='block text-xl font-semibold text-foreground'>72%</span>
        <span className='block text-xs text-muted-foreground'>Chapter 4 mastered</span>
      </span>
    </div>

    {/* Streak */}
    <div className='rise float-y absolute right-[4%] bottom-[8%] rounded-2xl border border-border bg-card p-3.5 shadow-lg' style={{ animationDelay: '700ms, 1.4s' }}>
      <p className='flex items-center gap-1.5 text-sm font-semibold text-foreground'><Flame className='flame-flicker h-4 w-4 text-amber-500' /> 12-day streak</p>
      <div className='mt-2 flex gap-1'>
        {DAYS.map((day, index) => (
          <span key={index} className={cn('pop grid h-5 w-5 place-items-center rounded-full text-[9px] font-bold', index < 6 ? 'bg-emerald-500 text-[#022C22]' : 'border border-dashed border-border text-muted-foreground')} style={{ animationDelay: `${900 + index * 70}ms` }}>
            {index < 6 ? <Check className='h-3 w-3' strokeWidth={3} /> : day}
          </span>
        ))}
      </div>
    </div>
  </div>
);

export default StudyScene;
