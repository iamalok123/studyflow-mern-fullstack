import { useEffect, useRef, useState } from 'react';
import { BookOpenCheck, Check, FileText, Flame, Layers, MessageCircle, Sparkles, Timer, Trophy, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

const LESSONS = [
  { question: 'Where does the Krebs cycle happen?', answer: 'In the mitochondrial matrix. Each turn makes 3 NADH, 1 FADH₂ and 1 ATP.', source: 'Mitochondria make most of the cell’s ATP.', page: 9 },
  { question: 'What is osmosis, in one line?', answer: 'Water moving across a membrane towards the side with more dissolved solute.', source: 'Water follows the solute across the membrane.', page: 4 },
  { question: 'Mitosis or meiosis: what differs?', answer: 'Mitosis makes two identical cells. Meiosis makes four varied sex cells.', source: 'Meiosis halves the chromosome number.', page: 14 },
];
const STEPS = [
  { icon: Upload, label: 'Upload' },
  { icon: MessageCircle, label: 'Ask' },
  { icon: Sparkles, label: 'Answer' },
  { icon: Layers, label: 'Practise' },
];
const TOPICS = [
  { name: 'Cell structure', value: 92, bar: 'bg-emerald-500' },
  { name: 'Respiration', value: 72, bar: 'bg-indigo-500' },
  { name: 'Cell division', value: 48, bar: 'bg-amber-500' },
];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const STATS = [
  { icon: Trophy, value: '9/10', label: 'Last quiz' },
  { icon: Layers, value: '8', label: 'Cards due' },
  { icon: Timer, value: '25 min', label: 'Focus today' },
];

type Phase = 'asking' | 'answering' | 'practising' | 'erasing';

/** Types a question, writes its answer, pauses, erases, then moves to the next one. */
const useLesson = (visible: boolean) => {
  const [state, setState] = useState<{ index: number; phase: Phase; q: number; a: number }>({ index: 0, phase: 'asking', q: 0, a: 0 });
  const lesson = LESSONS[state.index];
  const still = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (still || !visible) return;
    const { phase, q, a, index } = state;
    let delay = 40;
    let next = state;
    if (phase === 'asking') {
      if (q < lesson.question.length) next = { ...state, q: q + 1 };
      else { delay = 450; next = { ...state, phase: 'answering' }; }
    } else if (phase === 'answering') {
      delay = 22;
      if (a < lesson.answer.length) next = { ...state, a: a + 1 };
      else { delay = 300; next = { ...state, phase: 'practising' }; }
    } else if (phase === 'practising') {
      delay = 2800;
      next = { ...state, phase: 'erasing' };
    } else {
      delay = 12;
      if (a > 0) next = { ...state, a: Math.max(0, a - 3) };
      else if (q > 0) next = { ...state, q: Math.max(0, q - 2) };
      else { delay = 300; next = { index: (index + 1) % LESSONS.length, phase: 'asking', q: 0, a: 0 }; }
    }
    const timer = window.setTimeout(() => setState(next), delay);
    return () => window.clearTimeout(timer);
  }, [state, lesson, still, visible]);

  if (still) return { lesson, question: lesson.question, answer: lesson.answer, step: 3, phase: 'practising' as Phase };
  const step = state.phase === 'asking' ? 1 : state.phase === 'answering' ? 2 : 3;
  return { lesson, question: lesson.question.slice(0, state.q), answer: lesson.answer.slice(0, state.a), step, phase: state.phase };
};

/** Whether the element is on screen; a hidden panel (the sign-in screen on a phone) never is. */
const useOnScreen = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, visible] as const;
};

/** Typed text laid over an invisible copy of the full text, so the card never changes height while typing. */
const Typed = ({ full, shown, caret }: { full: string; shown: string; caret: boolean }) => (
  <span className='grid'>
    <span className='invisible col-start-1 row-start-1'>{full}</span>
    <span className='col-start-1 row-start-1'>
      {shown}
      {caret && <span className='ml-0.5 inline-block h-[1em] w-0.5 translate-y-0.5 bg-emerald-500' />}
    </span>
  </span>
);

const CARD = 'panel-sheen rounded-2xl border border-border bg-card shadow-[0_24px_60px_-32px_rgba(15,23,42,0.45)]';
/** Parts dropped on short screens so the sign-in page still fits without scrolling. */
const TALL_ONLY = '[@media(max-height:860px)]:hidden';

/**
 * Two solid cards: asking your notes, then your progress. Decorative, so hidden from screen readers.
 * `compact` is for the auth screen, which must fit in one view.
 */
const StudyScene = ({ className, compact = false }: { className?: string; compact?: boolean }) => {
  const [ref, visible] = useOnScreen();
  const { lesson, question, answer, step, phase } = useLesson(visible);
  const extra = compact ? TALL_ONLY : '';

  return (
    <div ref={ref} className={cn('float-soft mx-auto grid w-full max-w-xl gap-3 text-left', className)} aria-hidden='true'>
      {/* Ask your notes */}
      <div className={cn(CARD, 'rise p-4 sm:p-5')} style={{ animationDelay: '150ms' }}>
        <div className='flex items-center justify-between gap-3 border-b border-border pb-3 text-xs font-medium text-muted-foreground'>
          <span className='flex items-center gap-1.5 text-sm font-semibold text-foreground'><MessageCircle className='h-4 w-4 text-emerald-600' /> Ask your notes</span>
          <span className='flex items-center gap-1.5'><FileText className='h-3.5 w-3.5' /> Cell Biology · 24 pages</span>
        </div>

        <ol className='mt-3 flex items-center gap-1.5'>
          {STEPS.map(({ icon: Icon, label }, index) => (
            <li key={label} className={cn('flex items-center gap-1.5', index < STEPS.length - 1 && 'flex-1')}>
              <span className={cn('flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold transition-colors duration-300', index === step ? 'bg-emerald-500 text-[#022C22]' : index < step ? 'bg-emerald-500/15 text-emerald-700' : 'bg-secondary text-muted-foreground')}>
                {index < step ? <Check className='h-3 w-3' strokeWidth={3} /> : <Icon className='h-3 w-3' />}
                <span className='hidden sm:inline'>{label}</span>
              </span>
              {index < STEPS.length - 1 && (
                <span className='h-0.5 flex-1 overflow-hidden rounded-full bg-secondary'>
                  <span className={cn('block h-full origin-left bg-emerald-500 transition-transform duration-500', index < step ? 'scale-x-100' : 'scale-x-0')} />
                </span>
              )}
            </li>
          ))}
        </ol>

        <p className='mt-3 ml-auto w-fit max-w-full rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm text-primary-foreground'>
          <Typed full={lesson.question} shown={question} caret={phase === 'asking'} />
        </p>
        <div className='mt-2.5 rounded-2xl rounded-tl-md bg-secondary px-3.5 py-2.5 text-sm leading-6 text-foreground'>
          <Typed full={lesson.answer} shown={answer} caret={phase === 'answering'} />
          <span className={cn('mt-1.5 flex items-center gap-2 text-[11px] font-semibold transition-opacity duration-300', step === 3 ? 'opacity-100' : 'opacity-0')}>
            <span className='rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-emerald-700'>p. {lesson.page}</span>
            <span className='flex items-center gap-1 text-indigo-600'><BookOpenCheck className='h-3 w-3' /> Saved as a flashcard</span>
          </span>
        </div>
        <p className={cn('mt-3 truncate border-l-2 border-amber-500 pl-3 text-xs text-muted-foreground', extra)}>
          <span key={lesson.page} className='highlight-sweep'>{lesson.source}</span>
        </p>
      </div>

      {/* Your progress */}
      <div className={cn(CARD, 'rise p-4 sm:p-5')} style={{ animationDelay: '300ms' }}>
        <div className='flex items-center justify-between gap-3'>
          <span className='text-sm font-semibold text-foreground'>Your progress</span>
          <span className='flex items-center gap-1.5 text-sm font-semibold text-foreground'><Flame className='flame-flicker h-4 w-4 text-amber-500' /> 12-day streak</span>
        </div>

        <div className='mt-3 grid gap-2'>
          {TOPICS.map((topic, index) => (
            <div key={topic.name} className='grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-xs'>
              <span className='truncate text-muted-foreground'>{topic.name}</span>
              <span className='h-2 overflow-hidden rounded-full bg-secondary'>
                <span className={cn('grow-bar block h-full rounded-full', topic.bar)} style={{ width: `${topic.value}%`, animationDelay: `${index * 0.35}s` }} />
              </span>
              <span className='text-right font-semibold text-foreground tabular-nums'>{topic.value}%</span>
            </div>
          ))}
        </div>

        <div className={cn('mt-3 flex justify-between', extra)}>
          {DAYS.map((day, index) => (
            <span key={index} className={cn('pop grid h-7 w-7 place-items-center rounded-full text-[10px] font-bold', index < 6 ? 'bg-emerald-500 text-[#022C22]' : 'border border-dashed border-border text-muted-foreground')} style={{ animationDelay: `${600 + index * 90}ms` }}>
              {index < 6 ? <Check className='h-3.5 w-3.5' strokeWidth={3} /> : day}
            </span>
          ))}
        </div>

        <div className='mt-3 grid grid-cols-3 gap-2'>
          {STATS.map(({ icon: Icon, value, label }) => (
            <div key={label} className='rounded-xl border border-border bg-secondary/50 px-2.5 py-2'>
              <span className='flex items-center gap-1.5 text-sm font-semibold text-foreground'><Icon className='h-3.5 w-3.5 text-emerald-600' /> {value}</span>
              <span className='block truncate text-[11px] text-muted-foreground'>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudyScene;
