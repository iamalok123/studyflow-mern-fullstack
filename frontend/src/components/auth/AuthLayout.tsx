import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, Flame, MessageSquareQuote, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const HIGHLIGHTS = [
  { icon: Sparkles, title: 'Summaries in seconds', text: 'Turn a 40-page chapter into the points that matter.' },
  { icon: MessageSquareQuote, title: 'Answers with page citations', text: 'Ask your PDF anything and jump to the source page.' },
  { icon: BookOpenCheck, title: 'Flashcards that come back on time', text: 'Spaced review schedules each card for you.' },
];

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

/** Split screen for login and sign-up: the form on the left, what StudyFlow does on the right. */
const AuthLayout = ({ title, subtitle, children, footer }: AuthLayoutProps) => (
  <div className='grid min-h-dvh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]'>
    <main className='flex flex-col px-5 py-6 sm:px-10'>
      <Link to='/' className='inline-flex w-fit items-center gap-2.5 rounded-lg text-lg font-bold text-foreground'>
        <span className='grid h-9 w-9 place-items-center rounded-xl bg-primary'>
          <img src='/logo2.svg' alt='' className='h-5 w-5' />
        </span>
        StudyFlow
      </Link>

      <div className='mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10'>
        <div className='rise'>
          <h1 className='text-3xl font-bold tracking-tight text-foreground'>{title}</h1>
          <p className='mt-2 text-sm text-muted-foreground'>{subtitle}</p>
        </div>
        <Card className='rise mt-7 gap-0 rounded-2xl py-0 shadow-sm' style={{ animationDelay: '60ms' }}>
          <CardContent className='p-6 sm:p-7'>{children}</CardContent>
        </Card>
        <div className='mt-6 text-center text-sm text-muted-foreground'>{footer}</div>
      </div>

      <p className='text-center text-xs text-muted-foreground'>
        By continuing, you agree to our{' '}
        <Link to='/terms' className='font-medium text-foreground underline-offset-4 hover:underline'>Terms of Service</Link> and{' '}
        <Link to='/privacy' className='font-medium text-foreground underline-offset-4 hover:underline'>Privacy Policy</Link>.
      </p>
    </main>

    <aside className='relative hidden overflow-hidden bg-primary p-12 text-white lg:flex lg:flex-col lg:justify-between' aria-hidden='true'>
      <div className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-size-[44px_44px] mask-[radial-gradient(ellipse_at_top_right,black,transparent_70%)]' />
      <div className='pointer-events-none absolute -top-40 -right-32 h-[28rem] w-[28rem] rounded-full bg-emerald-500/25 blur-3xl' />

      <div className='relative max-w-md'>
        <p className='text-sm font-semibold text-emerald-300'>Your PDFs, turned into a study plan</p>
        <h2 className='mt-3 text-4xl leading-tight font-bold tracking-tight text-balance'>Study smarter from the material you already have.</h2>
      </div>

      <ul className='relative grid max-w-md gap-3'>
        {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
          <li key={title} className='flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm'>
            <span className='grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300'>
              <Icon className='h-5 w-5' />
            </span>
            <span>
              <span className='block text-sm font-semibold'>{title}</span>
              <span className='mt-0.5 block text-sm text-slate-300'>{text}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className='relative flex max-w-md items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4'>
        <span className='grid h-11 w-11 place-items-center rounded-xl bg-amber-400/15 text-amber-300'><Flame className='h-5 w-5' /></span>
        <span className='text-sm text-slate-300'><span className='font-semibold text-white'>A little every day.</span> Your streak, Daily Review and focus timer keep you on track.</span>
      </div>
    </aside>
  </div>
);

export default AuthLayout;
