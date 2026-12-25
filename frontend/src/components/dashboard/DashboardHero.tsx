import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Flame } from 'lucide-react';
import type { IDashboard } from '../../types/models';
import { preloadOnIntent } from '../layout/preloadOnIntent';
import AnimatedNumber from '../ui/AnimatedNumber';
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

const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' });

const DashboardHero: React.FC<{ dashboard: IDashboard; activity: ActivityItem[]; username?: string }> = ({ dashboard, activity, username }) => {
  const step = nextStep(dashboard, activity);
  const streak = dashboard.overview.studyStreak ?? 0;
  const week = dashboard.activity?.slice(-7) ?? [];

  return (
    <section className='rise relative overflow-hidden rounded-2xl bg-slate-950 p-6 text-white sm:p-8 lg:p-10'>
      <svg className='absolute -right-24 -top-32 h-112 w-112 text-emerald-400' viewBox='0 0 400 400' fill='none' stroke='currentColor' aria-hidden='true'>
        {[60, 100, 140, 180].map((radius, index) => (
          <circle key={radius} cx='200' cy='200' r={radius} strokeWidth='18' strokeOpacity={0.16 - index * 0.035} />
        ))}
      </svg>
      <div className='relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between'>
        <div className='max-w-xl'>
          <h1 className='text-3xl font-black tracking-tight text-balance wrap-anywhere sm:text-4xl lg:text-5xl'>
            {greeting()}{username && <>, <span className='text-emerald-300'>{username}</span></>}
          </h1>
          <p className='mt-3 text-base leading-relaxed text-slate-300'>{step.text}</p>
          <Link
            to={step.path}
            {...preloadOnIntent(step.path.split('?')[0])}
            className='press group mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-emerald-400 px-6 text-sm font-black text-slate-950 hover:bg-emerald-300'
          >
            {step.action}
            <ArrowRight className='h-4 w-4 transition-[translate] duration-300 ease-out-soft group-hover:translate-x-1' strokeWidth={2.5} aria-hidden='true' />
          </Link>
        </div>

        {(streak > 0 || week.length > 0) && (
          <div className='shrink-0 rounded-2xl border border-white/10 bg-slate-900 p-4 sm:p-5'>
            <p className='flex items-center gap-2 text-sm font-semibold text-slate-300'>
              <Flame className={`h-5 w-5 ${streak ? 'text-amber-400' : 'text-slate-500'}`} aria-hidden='true' />
              <span><AnimatedNumber value={streak} className='text-xl font-black text-white' /> day streak</span>
            </p>
            {week.length > 0 && (
              <ol className='mt-4 flex gap-2'>
                {week.map((day, index) => {
                  const name = dayName.format(new Date(`${day.date}T00:00:00Z`));
                  return (
                    <li key={day.date} className='flex flex-col items-center gap-1.5 text-xs font-semibold text-slate-300'>
                      <span
                        className={`pop grid h-8 w-8 place-items-center rounded-full ${day.count ? 'bg-emerald-400 text-slate-950' : 'border border-slate-600'} ${index === week.length - 1 ? 'ring-2 ring-white/60 ring-offset-2 ring-offset-slate-900' : ''}`}
                        style={{ animationDelay: `${200 + index * 50}ms` }}
                      >
                        {day.count > 0 && <Check className='h-4 w-4' strokeWidth={3} aria-hidden='true' />}
                      </span>
                      <span aria-hidden='true'>{name.slice(0, 2)}</span>
                      <span className='sr-only'>{name}: {day.count ? 'studied' : 'no activity'}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default DashboardHero;
