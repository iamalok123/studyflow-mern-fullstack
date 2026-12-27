import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import WordsIn from '@/components/home/motion/WordsIn';
import type { IDashboard } from '../../types/models';
import { preloadOnIntent } from '../layout/preloadOnIntent';
import type { ActivityItem } from './activity';

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  return hour < 18 ? 'Good afternoon' : 'Good evening';
};

/** The single most useful thing to do next. */
const nextStep = ({ overview }: IDashboard, activity: ActivityItem[]) => {
  const due = overview.dueFlashcards ?? 0;
  if (due > 0) {
    return { text: `${due} ${due === 1 ? 'card is' : 'cards are'} ready to review. A short session now keeps them in memory.`, action: 'Start review', path: '/review' };
  }
  if (!overview.totalDocuments) {
    return { text: 'Add a PDF and StudyFlow turns it into answers, flashcards and quizzes.', action: 'Add your first PDF', path: '/documents?new=1' };
  }
  const openQuiz = activity.find((item) => item.isOpenQuiz);
  if (openQuiz) {
    return { text: 'You have a quiz waiting. See how much has stuck.', action: 'Take the quiz', path: openQuiz.path };
  }
  const document = activity.find((item) => item.kind === 'document');
  if (document && !overview.totalFlashcards) {
    return { text: 'Turn your latest document into flashcards to start remembering it.', action: 'Make flashcards', path: `${document.path}?tab=Flashcards` };
  }
  return {
    text: overview.dueFlashcards === 0 ? 'You are caught up on reviews. A good time to read ahead.' : 'Pick up where you left off.',
    action: 'Continue studying',
    path: document?.path ?? '/documents',
  };
};

const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

const DashboardHero: React.FC<{ dashboard: IDashboard; activity: ActivityItem[]; username?: string; className?: string }> = ({ dashboard, activity, username, className }) => {
  const step = nextStep(dashboard, activity);
  return (
    <section className={cn('rise app-panel relative flex flex-col justify-between overflow-hidden p-6 sm:p-8', className)}>
      <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_100%_0%,rgba(16,185,129,0.10),transparent_60%)]' aria-hidden='true' />
      <div className='bg-ruled pointer-events-none absolute inset-0 mask-[linear-gradient(to_left,black,transparent_70%)] opacity-60' aria-hidden='true' />
      <div className='aurora pointer-events-none absolute -top-16 -right-10 h-52 w-52 rounded-full bg-emerald-400/20 blur-3xl' aria-hidden='true' />
      <span className='drift pointer-events-none absolute top-6 right-8 hidden font-heading text-3xl text-emerald-600/30 sm:block' aria-hidden='true'>π</span>
      <span className='drift pointer-events-none absolute right-24 bottom-8 hidden font-heading text-2xl text-emerald-600/25 sm:block' style={{ animationDelay: '-4s' }} aria-hidden='true'>Σ</span>
      <div className='relative'>
        <p className='flex items-center gap-2 text-sm font-medium text-muted-foreground'>
          <CalendarDays className='h-4 w-4' aria-hidden='true' /> {today.format(new Date())}
        </p>
        <h1 className='mt-3 text-3xl font-medium tracking-tight text-balance wrap-anywhere text-foreground sm:text-4xl'>
          <WordsIn text={`${greeting()}${username ? ',' : ''}`} />{username && <span className='word-in text-brand-strong' style={{ animationDelay: '180ms' }}>{username}</span>}
        </h1>
        <p className='mt-3 max-w-xl text-base leading-relaxed text-muted-foreground'>{step.text}</p>
      </div>
      <Button asChild size='lg' className='group relative mt-7 w-fit'>
        <Link to={step.path} {...preloadOnIntent(step.path.split('?')[0])}>
          {step.action}
          <ArrowRight className='transition-transform duration-200 group-hover:translate-x-0.5' aria-hidden='true' />
        </Link>
      </Button>
    </section>
  );
};

export default DashboardHero;
