import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, Check, Flame, MessageSquareQuote, Sparkles, Trophy } from 'lucide-react';
import BrandMark from '@/components/home/BrandMark';
import Ribbons from '@/components/home/motion/Ribbons';
import Typewriter from '@/components/home/motion/Typewriter';
import WordsIn from '@/components/home/motion/WordsIn';
import ThemeToggle from '@/components/theme/ThemeToggle';

const QUESTIONS = ['Summarise chapter 4 for me…', 'Make 20 flashcards from this lecture…', 'Where does the Krebs cycle happen?', 'Quiz me on the French Revolution…'];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

/** The animated half of the auth screen: a living preview of StudyFlow. */
const ShowcasePanel = () => (
  <aside className='relative isolate hidden overflow-hidden border-l border-border bg-card/40 lg:flex lg:flex-col lg:justify-center lg:px-12 xl:px-16' aria-hidden='true'>
    <div className='bg-grid absolute inset-0 -z-20 mask-[radial-gradient(ellipse_at_center,black,transparent_75%)]' />
    <div className='absolute top-1/4 left-1/2 -z-10 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl' />
    <Ribbons className='absolute inset-x-0 bottom-0 -z-10 h-72 w-full opacity-80' />

    <div className='mx-auto w-full max-w-md'>
      <p className='rise text-sm font-semibold text-emerald-700'>Your PDFs, turned into a study plan</p>
      <h2 className='mt-3 text-4xl leading-tight font-medium tracking-tight text-balance text-foreground xl:text-5xl'>
        <WordsIn text='Study smarter from what you already have.' accent='smarter' delay={150} />
      </h2>

      <div className='rise glow-border mt-10 rounded-2xl bg-card/90 p-4 backdrop-blur' style={{ animationDelay: '500ms' }}>
        <p className='flex items-center gap-2 text-xs font-semibold text-indigo-600'><MessageSquareQuote className='h-3.5 w-3.5' /> Ask your PDF</p>
        <p className='mt-2 min-h-6 text-sm text-foreground'><Typewriter phrases={QUESTIONS} /></p>
      </div>

      <div className='mt-4 grid grid-cols-2 gap-4'>
        <div className='rise float-y rounded-2xl border border-border bg-card/90 p-4 backdrop-blur' style={{ animationDelay: '700ms, 1.2s' }}>
          <p className='flex items-center justify-between text-xs font-medium text-muted-foreground'>Study streak <Flame className='h-4 w-4 text-amber-500' /></p>
          <p className='mt-1 text-2xl font-semibold text-foreground'>12 days</p>
          <div className='mt-3 flex justify-between'>
            {DAYS.map((day, index) => (
              <span key={index} className={`pop grid h-5 w-5 place-items-center rounded-full text-[9px] font-bold ${index < 6 ? 'bg-emerald-500 text-[#022C22]' : 'border border-dashed border-border text-muted-foreground'}`} style={{ animationDelay: `${900 + index * 80}ms` }}>
                {index < 6 ? <Check className='h-3 w-3' strokeWidth={3} /> : day}
              </span>
            ))}
          </div>
        </div>
        <div className='rise float-y rounded-2xl border border-border bg-card/90 p-4 backdrop-blur' style={{ animationDelay: '900ms, 1.6s' }}>
          <p className='flex items-center justify-between text-xs font-medium text-muted-foreground'>Quiz score <Trophy className='h-4 w-4 text-amber-500' /></p>
          <p className='mt-1 text-2xl font-semibold text-foreground'>9 / 10</p>
          <div className='mt-3 h-1.5 overflow-hidden rounded-full bg-muted'><div className='h-full w-[90%] origin-left rounded-full bg-amber-500 [animation:demo-bar_1.4s_var(--ease-out-soft)_1.1s_both]' /></div>
        </div>
      </div>

      <div className='rise mt-4 flex items-center gap-3 rounded-2xl border border-border bg-card/90 p-4 backdrop-blur' style={{ animationDelay: '1100ms' }}>
        <span className='grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/12 text-emerald-700'><Sparkles className='h-5 w-5' /></span>
        <span className='text-sm text-muted-foreground'><span className='font-semibold text-foreground'>Summary ready.</span> 24 pages, 6 key ideas, 20 flashcards.</span>
        <BookOpenCheck className='ml-auto h-5 w-5 text-indigo-500' />
      </div>
    </div>
  </aside>
);

/** Split screen for login and sign-up: the form on one side, a live preview on the other. */
const AuthLayout = ({ title, subtitle, children, footer }: AuthLayoutProps) => (
  <div className='grid min-h-dvh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]'>
    <main className='relative isolate flex flex-col overflow-hidden px-5 py-6 sm:px-10'>
      <div className='pointer-events-none absolute -top-32 -left-32 -z-10 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl lg:hidden' aria-hidden='true' />
      <div className='flex items-center justify-between'>
        <BrandMark />
        <ThemeToggle />
      </div>

      <div className='mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10'>
        <h1 className='text-4xl font-medium tracking-tight text-foreground'><WordsIn text={title} /></h1>
        <p className='rise mt-3 text-base text-muted-foreground' style={{ animationDelay: '200ms' }}>{subtitle}</p>
        <div className='rise glow-border mt-8 rounded-3xl bg-card p-6 shadow-xl shadow-slate-950/5 sm:p-7' style={{ animationDelay: '300ms' }}>{children}</div>
        <div className='rise mt-6 text-center text-sm text-muted-foreground' style={{ animationDelay: '450ms' }}>{footer}</div>
      </div>

      <p className='text-center text-xs text-muted-foreground'>
        By continuing, you agree to our{' '}
        <Link to='/terms' className='font-medium text-foreground underline-offset-4 hover:underline'>Terms of Service</Link> and{' '}
        <Link to='/privacy' className='font-medium text-foreground underline-offset-4 hover:underline'>Privacy Policy</Link>.
      </p>
    </main>
    <ShowcasePanel />
  </div>
);

export default AuthLayout;
