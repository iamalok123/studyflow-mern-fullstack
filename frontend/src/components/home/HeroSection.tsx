import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Check, FileText, Flame, MessageSquare, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '../../context/useAuth';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** A still picture of the app, drawn with markup so it stays sharp and light. */
const ProductPreview = () => (
  <div className='relative' aria-hidden='true'>
    <div className='absolute -inset-6 -z-10 rounded-[2rem] bg-[radial-gradient(60%_60%_at_70%_30%,rgba(16,185,129,0.18),transparent)]' />
    <div className='overflow-hidden rounded-2xl border border-border bg-card shadow-[0_30px_80px_-30px_rgba(15,23,42,0.35)]'>
      <div className='flex items-center gap-1.5 border-b border-border bg-secondary/60 px-4 py-3'>
        <span className='h-2.5 w-2.5 rounded-full bg-slate-300' /><span className='h-2.5 w-2.5 rounded-full bg-slate-300' /><span className='h-2.5 w-2.5 rounded-full bg-slate-300' />
        <span className='ml-3 truncate text-xs font-medium text-muted-foreground'>Organic Chemistry — Chapter 4.pdf</span>
      </div>
      <div className='grid gap-4 p-4 sm:grid-cols-[1.25fr_1fr] sm:p-5'>
        <div className='grid gap-3'>
          <div className='rounded-xl border border-border p-4'>
            <div className='flex items-center gap-2 text-xs font-semibold text-emerald-700'><Sparkles className='h-3.5 w-3.5' /> Summary</div>
            <div className='mt-3 grid gap-2'>
              <span className='h-2 w-full rounded-full bg-slate-200' /><span className='h-2 w-11/12 rounded-full bg-slate-200' /><span className='h-2 w-4/5 rounded-full bg-slate-200' />
            </div>
          </div>
          <div className='rounded-xl border border-border p-4'>
            <div className='flex items-center gap-2 text-xs font-semibold text-indigo-600'><MessageSquare className='h-3.5 w-3.5' /> Ask your PDF</div>
            <p className='mt-3 rounded-lg bg-secondary px-3 py-2 text-xs text-foreground'>Why is the SN1 reaction faster with tertiary carbons?</p>
            <p className='mt-2 text-xs leading-5 text-muted-foreground'>The tertiary carbocation is stabilised by three alkyl groups… <span className='rounded bg-emerald-50 px-1 font-semibold text-emerald-700'>p. 12</span></p>
          </div>
        </div>
        <div className='grid content-start gap-3'>
          <div className='rounded-xl bg-primary p-4 text-white'>
            <div className='flex items-center justify-between text-xs text-slate-300'>Study streak <Flame className='h-4 w-4 text-amber-400' /></div>
            <div className='mt-1 text-2xl font-bold'>12 days</div>
            <div className='mt-3 flex justify-between'>
              {DAYS.map((day, index) => (
                <span key={index} className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-semibold ${index < 6 ? 'bg-emerald-400 text-emerald-950' : 'border border-dashed border-white/30 text-slate-400'}`}>{day}</span>
              ))}
            </div>
          </div>
          <div className='rounded-xl border border-border p-4'>
            <div className='flex items-center gap-2 text-xs font-semibold text-amber-700'><BookOpenCheck className='h-3.5 w-3.5' /> Quiz score</div>
            <div className='mt-2 text-2xl font-bold text-foreground'>8 / 10</div>
            <div className='mt-2 h-1.5 rounded-full bg-slate-100'><div className='h-full w-4/5 rounded-full bg-amber-500' /></div>
          </div>
          <div className='rounded-xl border border-border p-4'>
            <div className='flex items-center gap-2 text-xs font-semibold text-pink-600'><FileText className='h-3.5 w-3.5' /> 24 flashcards due</div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const HeroSection = () => {
  const { isAuthenticated } = useAuth();
  return (
    <section className='relative overflow-hidden'>
      <div className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.04)_1px,transparent_1px)] bg-size-[48px_48px] mask-[radial-gradient(ellipse_at_top,black,transparent_70%)]' />
      <div className='relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 md:pt-20 lg:grid-cols-[1fr_1.1fr] lg:gap-14'>
        <div className='rise'>
          <Badge variant='outline' className='rounded-full border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800'>
            <Sparkles className='h-3.5 w-3.5' /> AI study workspace for your PDFs
          </Badge>
          <h1 className='mt-5 text-4xl leading-[1.05] font-bold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl'>
            Turn dense documents into a clear study flow.
          </h1>
          <p className='mt-5 max-w-xl text-lg leading-8 text-muted-foreground'>
            Upload a PDF and get a summary, answers with page citations, flashcards and quizzes, then keep going with a daily streak.
          </p>
          <div className='mt-8 flex flex-col gap-3 sm:flex-row'>
            <Button asChild size='lg' className='group'>
              <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                {isAuthenticated ? 'Open your dashboard' : 'Start studying free'}
                <ArrowRight className='transition-transform duration-200 group-hover:translate-x-0.5' />
              </Link>
            </Button>
            <Button asChild size='lg' variant='outline'><a href='#how-it-works'>See how it works</a></Button>
          </div>
          <ul className='mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground'>
            {['Free to use', 'Your files stay private', 'Works on any device'].map((point) => (
              <li key={point} className='flex items-center gap-1.5'><Check className='h-4 w-4 text-emerald-600' /> {point}</li>
            ))}
          </ul>
        </div>
        <div className='rise' style={{ animationDelay: '120ms' }}><ProductPreview /></div>
      </div>
    </section>
  );
};

export default HeroSection;
