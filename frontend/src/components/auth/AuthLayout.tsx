import { ReactNode, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StudyScene from '@/components/home/motion/StudyScene';
import WordsIn from '@/components/home/motion/WordsIn';
import { pages } from '@/lib/routes';
import { warmApi } from '@/lib/warmup';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

/**
 * One still screen for login and sign-up: the form on the left, a moving study desk on the right.
 * No logo, no theme switch and no hover effects, so the form is the only thing to act on.
 */
const AuthLayout = ({ title, subtitle, children, footer }: AuthLayoutProps) => {
  useEffect(() => {
    if (import.meta.env.MODE === 'test') return;
    // While the person types, wake the API and fetch the signed-in shell and dashboard code.
    warmApi();
    const preload = () => {
      import('../../pages/Auth/ProtectedRoute').catch(() => {});
      pages.dashboard().catch(() => {});
    };
    const idle = window.requestIdleCallback?.(preload, { timeout: 1500 }) ?? window.setTimeout(preload, 600);
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(idle) : window.clearTimeout(idle));
  }, []);

  return (
  <div className='grid h-dvh overflow-hidden bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]'>
    <main className='relative isolate flex min-h-0 flex-col overflow-y-auto px-5 py-5 sm:px-10'>
      <div className='aurora pointer-events-none absolute -top-32 -left-32 -z-10 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl' aria-hidden='true' />
      <div className='mx-auto my-auto w-full max-w-md py-4'>
        <h1 className='text-3xl font-medium tracking-tight text-foreground sm:text-4xl'><WordsIn text={title} /></h1>
        <p className='rise mt-2 text-base text-muted-foreground' style={{ animationDelay: '200ms' }}>{subtitle}</p>
        <div className='rise panel-sheen mt-6 rounded-3xl border border-border bg-card p-5 shadow-xl shadow-slate-950/5 sm:p-6' style={{ animationDelay: '300ms' }}>{children}</div>
        <div className='rise mt-5 text-center text-sm text-muted-foreground' style={{ animationDelay: '450ms' }}>{footer}</div>
        <p className='rise mt-3 text-center text-xs text-muted-foreground' style={{ animationDelay: '500ms' }}>
          By continuing, you agree to our <Link to='/terms' className='font-medium text-foreground underline underline-offset-4'>Terms</Link> and{' '}
          <Link to='/privacy' className='font-medium text-foreground underline underline-offset-4'>Privacy Policy</Link>.
        </p>
      </div>
    </main>

    <aside className='relative isolate hidden overflow-hidden border-l border-border bg-secondary/40 lg:flex lg:flex-col lg:justify-center lg:px-10 xl:px-14' aria-hidden='true'>
      <div className='bg-ruled absolute inset-0 -z-20 opacity-70' />
      <div className='aurora absolute top-[10%] left-[15%] -z-10 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl' />
      <div className='aurora absolute right-[5%] bottom-[5%] -z-10 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl' style={{ animationDelay: '-9s' }} />
      <div className='mx-auto w-full max-w-xl'>
        <p className='rise text-sm font-semibold text-emerald-700'>Your notes, turned into lessons</p>
        <h2 className='mt-2 text-4xl leading-tight font-medium tracking-tight text-balance text-foreground xl:text-[2.75rem]'>
          <WordsIn text='Read it once. Remember it for the exam.' accent='Remember' delay={150} />
        </h2>
        <StudyScene compact className='mt-6' />
      </div>
    </aside>
  </div>
  );
};

export default AuthLayout;
