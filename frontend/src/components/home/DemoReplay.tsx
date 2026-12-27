import { useEffect, useState } from 'react';
import { BookOpenCheck, Check, FileText, Loader2, MessageSquareQuote, Sparkles, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useInView } from './motion/useInView';
import SectionHeading from './SectionHeading';

const STEPS = [
  { icon: FileText, title: 'Upload', detail: 'Cell_Biology_Ch4.pdf · 24 pages' },
  { icon: Sparkles, title: 'Summary', detail: 'Key ideas, terms and likely exam points' },
  { icon: MessageSquareQuote, title: 'Ask', detail: 'Answers that cite the page' },
  { icon: BookOpenCheck, title: 'Flashcards', detail: '20 cards, scheduled for review' },
  { icon: Trophy, title: 'Quiz', detail: 'See what stuck' },
];
const STEP_MS = 2600;

const Upload = () => (
  <div className='grid h-full place-items-center'>
    <div className='w-full max-w-sm rounded-2xl border border-dashed border-emerald-400/60 bg-emerald-500/5 p-6 text-center'>
      <FileText className='mx-auto h-8 w-8 text-emerald-600' />
      <p className='mt-3 text-sm font-semibold text-foreground'>Cell_Biology_Ch4.pdf</p>
      <div className='mt-4 h-1.5 overflow-hidden rounded-full bg-muted'>
        <div className='h-full origin-left rounded-full bg-emerald-500 [animation:demo-bar_2.2s_var(--ease-out-soft)_both]' />
      </div>
      <p className='mt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground'><Loader2 className='h-3 w-3 animate-spin' /> Reading 24 pages</p>
    </div>
  </div>
);

const Summary = () => (
  <div className='grid gap-3'>
    <p className='flex items-center gap-2 text-sm font-semibold text-emerald-700'><Sparkles className='h-4 w-4' /> Summary</p>
    {['Mitochondria turn glucose into ATP through cellular respiration.', 'The Krebs cycle runs in the matrix; the electron transport chain on the inner membrane.', 'Exam focus: compare aerobic and anaerobic yields (36 vs 2 ATP).'].map((line, index) => (
      <p key={line} className='rise rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm text-foreground' style={{ animationDelay: `${index * 350}ms` }}>{line}</p>
    ))}
  </div>
);

const Ask = () => (
  <div className='grid gap-3'>
    <p className='rise ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground'>Where does the Krebs cycle happen?</p>
    <div className='rise max-w-[90%] rounded-2xl rounded-tl-md border border-border bg-background/60 px-4 py-3 text-sm leading-6 text-foreground' style={{ animationDelay: '500ms' }}>
      In the <b>mitochondrial matrix</b>. Each turn produces 3 NADH, 1 FADH₂ and 1 ATP.
      <span className='mt-2 flex gap-1.5'>
        <span className='rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-xs font-semibold text-emerald-700'>p. 9</span>
        <span className='rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-xs font-semibold text-emerald-700'>p. 11</span>
      </span>
    </div>
  </div>
);

const Flashcards = () => (
  <div className='grid h-full place-items-center [perspective:900px]'>
    <div className='relative h-40 w-full max-w-sm [transform-style:preserve-3d] [animation:demo-flip_2.4s_var(--ease-out-soft)_0.6s_both]'>
      <div className='absolute inset-0 grid place-items-center rounded-2xl border border-border bg-card p-5 text-center text-base font-semibold text-foreground [backface-visibility:hidden]'>What does the electron transport chain produce?</div>
      <div className='absolute inset-0 grid place-items-center rounded-2xl border border-indigo-400/40 bg-indigo-500/10 p-5 text-center text-base text-foreground [backface-visibility:hidden] [transform:rotateY(180deg)]'>About 32–34 ATP, using oxygen as the final electron acceptor.</div>
    </div>
  </div>
);

const Quiz = () => (
  <div className='grid h-full place-items-center text-center'>
    <div>
      <Trophy className='pop mx-auto h-10 w-10 text-amber-500' />
      <p className='mt-3 text-4xl font-semibold text-foreground'>9 / 10</p>
      <p className='mt-1 text-sm text-muted-foreground'>Review: anaerobic respiration</p>
      <div className='mx-auto mt-4 h-2 w-56 overflow-hidden rounded-full bg-muted'>
        <div className='h-full w-[90%] origin-left rounded-full bg-amber-500 [animation:demo-bar_1.2s_var(--ease-out-soft)_both]' />
      </div>
    </div>
  </div>
);

const SCREENS = [Upload, Summary, Ask, Flashcards, Quiz];

/** A looping replay of what happens to an uploaded PDF. */
const DemoReplay = () => {
  const { ref, inView } = useInView<HTMLDivElement>();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setStep((value) => (value + 1) % STEPS.length), STEP_MS);
    return () => window.clearInterval(timer);
  }, [inView]);

  const Screen = SCREENS[step];
  return (
    <section id='demo' className='scroll-mt-20 py-20 sm:py-28'>
      <div className='mx-auto max-w-6xl px-4 sm:px-6'>
        <SectionHeading eyebrow='Demo' title='Watch one PDF become a week of revision'>
          A sped-up replay of what StudyFlow does with a chapter of notes.
        </SectionHeading>

        <div ref={ref} className='mt-14 grid overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-slate-950/5 lg:grid-cols-[0.85fr_1.15fr]'>
          <ol className='grid content-start gap-1 border-b border-border p-4 sm:p-6 lg:border-r lg:border-b-0'>
            {STEPS.map(({ icon: Icon, title, detail }, index) => {
              const done = index < step;
              const current = index === step;
              return (
                <li key={title}>
                  <button
                    type='button'
                    onClick={() => setStep(index)}
                    className={cn('flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors', current ? 'bg-secondary' : 'hover:bg-secondary/60')}
                  >
                    <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl border transition-colors duration-300', done ? 'border-emerald-500 bg-emerald-500 text-white' : current ? 'border-emerald-400 text-emerald-600' : 'border-border text-muted-foreground')}>
                      {done ? <Check className='h-4 w-4' strokeWidth={3} /> : <Icon className='h-4 w-4' />}
                    </span>
                    <span className='min-w-0'>
                      <span className={cn('block text-sm font-semibold', current || done ? 'text-foreground' : 'text-muted-foreground')}>{title}</span>
                      <span className='block truncate text-xs text-muted-foreground'>{detail}</span>
                    </span>
                    {current && <span className='ml-auto h-1.5 w-12 overflow-hidden rounded-full bg-muted'><span key={step} className='block h-full origin-left rounded-full bg-emerald-500 [animation:demo-bar_2.6s_linear_both]' /></span>}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className='relative min-h-80 bg-[radial-gradient(80%_60%_at_80%_0%,color-mix(in_oklab,var(--brand)_10%,transparent),transparent)] p-5 sm:p-8'>
            <div className='mb-5 flex items-center gap-1.5'>
              <span className='h-2.5 w-2.5 rounded-full bg-rose-400/80' /><span className='h-2.5 w-2.5 rounded-full bg-amber-400/80' /><span className='h-2.5 w-2.5 rounded-full bg-emerald-400/80' />
              <span className='ml-3 text-xs text-muted-foreground'>studyflow · Cell Biology</span>
            </div>
            <div key={step} className='page-enter h-[calc(100%-2.5rem)] min-h-64'><Screen /></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DemoReplay;
