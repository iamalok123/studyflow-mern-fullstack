import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, BookOpenCheck, Brain, FileText, Flame, Layers, ListChecks, MessageSquareQuote, Paperclip, Sparkles, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '../../context/useAuth';
import Marquee from './motion/Marquee';
import Ribbons from './motion/Ribbons';
import Typewriter from './motion/Typewriter';
import WordsIn from './motion/WordsIn';

const QUESTIONS = [
  'Summarise chapter 4 of my biology notes…',
  'Why does the SN1 reaction prefer tertiary carbons?',
  'Make 20 flashcards from this lecture…',
  'Quiz me on the French Revolution…',
  'Explain eigenvalues like I am new to this…',
];

const CHIPS = [
  { icon: Sparkles, text: 'Summarise a chapter' },
  { icon: MessageSquareQuote, text: 'Answers with page numbers' },
  { icon: BookOpenCheck, text: 'Spaced flashcards' },
  { icon: ListChecks, text: 'Quizzes with explanations' },
  { icon: Flame, text: 'Daily streak' },
  { icon: Timer, text: 'Focus timer' },
  { icon: Brain, text: 'Mind maps' },
  { icon: Layers, text: 'Workspaces' },
  { icon: FileText, text: 'Explain any term' },
];

const HeroSection = () => {
  const { isAuthenticated } = useAuth();
  const start = isAuthenticated ? '/dashboard' : '/register';

  return (
    <section className='relative isolate overflow-hidden pt-10 pb-16 sm:pt-16 sm:pb-24'>
      <div className='bg-grid pointer-events-none absolute inset-0 -z-10 mask-[radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]' aria-hidden='true' />
      <div className='pointer-events-none absolute -top-40 left-1/2 -z-10 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl dark:bg-emerald-500/10' aria-hidden='true' />

      <div className='mx-auto max-w-6xl px-4 text-center sm:px-6'>
        <Link to={start} className='rise group mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-card/70 py-1 pr-3 pl-1 text-sm text-muted-foreground shadow-xs backdrop-blur transition-colors hover:border-emerald-400/60 hover:text-foreground'>
          <span className='relative flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-700'>
            <span className='relative flex h-2 w-2'>
              <span className='ping-soft absolute inset-0 rounded-full bg-emerald-500' />
              <span className='relative h-2 w-2 rounded-full bg-emerald-500' />
            </span>
            New
          </span>
          Every answer now cites its page
          <ArrowRight className='h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5' />
        </Link>

        <h1 className='mx-auto mt-7 max-w-4xl text-5xl leading-[1.02] font-medium tracking-tight text-balance text-foreground sm:text-6xl lg:text-7xl'>
          <WordsIn text='Turn any PDF into a study plan' accent='study' delay={100} />
        </h1>
        <p className='rise mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground' style={{ animationDelay: '450ms' }}>
          Upload your notes or a textbook chapter. StudyFlow writes the summary, answers your questions with page numbers, and builds flashcards and quizzes you can practise every day.
        </p>
      </div>

      <div className='relative mt-12'>
        <Ribbons className='absolute inset-x-0 top-1/2 -z-10 h-[24rem] w-full -translate-y-1/2 sm:h-[30rem]' />
        <div className='rise mx-auto max-w-2xl px-4' style={{ animationDelay: '600ms' }}>
          <div className='glow-border rounded-3xl bg-card/90 p-4 text-left shadow-2xl shadow-emerald-950/10 backdrop-blur-xl sm:p-5'>
            <p className='min-h-14 text-base text-muted-foreground sm:text-lg'>
              <Typewriter phrases={QUESTIONS} className='text-foreground/85' />
            </p>
            <div className='mt-4 flex items-center justify-between gap-3'>
              <div className='flex items-center gap-2'>
                <span className='grid h-9 w-9 place-items-center rounded-xl border border-border text-muted-foreground'><Paperclip className='h-4 w-4' /></span>
                <span className='hidden items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-medium text-muted-foreground sm:inline-flex'>
                  <FileText className='h-3.5 w-3.5 text-emerald-600' /> Biology_notes.pdf · 24 pages
                </span>
              </div>
              <Button asChild variant='brand' className='group'>
                <Link to={start}>
                  {isAuthenticated ? 'Open dashboard' : 'Start free'}
                  <ArrowUp className='transition-transform duration-200 group-hover:-translate-y-0.5' />
                </Link>
              </Button>
            </div>
          </div>
          <p className='mt-5 text-center text-sm text-muted-foreground'>Free to start. No credit card. Works on any device.</p>
        </div>
      </div>

      <Marquee className='mx-auto mt-12 max-w-5xl' duration={45}>
        {CHIPS.map(({ icon: Icon, text }) => (
          <span key={text} className='inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-xs'>
            <Icon className='h-4 w-4 text-emerald-600' aria-hidden='true' /> {text}
          </span>
        ))}
      </Marquee>
    </section>
  );
};

export default HeroSection;
