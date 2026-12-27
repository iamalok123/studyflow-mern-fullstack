import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BrainCircuit, FileText } from 'lucide-react';
import { timeAgo } from '../../lib/format';
import { preloadOnIntent } from '../layout/preloadOnIntent';
import type { ActivityItem } from './activity';

const ContinueLearning: React.FC<{ items: ActivityItem[] }> = ({ items }) => (
  <section aria-label='Continue learning' className='rise' style={{ '--i': 4 } as React.CSSProperties}>
    <h2 className='mb-3 text-lg font-bold tracking-tight text-foreground'>Continue learning</h2>
    <div className='grid gap-3 sm:gap-5 md:grid-cols-3'>
      {items.map((item) => {
        const isDocument = item.kind === 'document';
        const Icon = isDocument ? FileText : BrainCircuit;
        return (
          <Link key={`${item.kind}-${item.id}`} to={item.path} {...preloadOnIntent(item.path)} className='app-panel app-panel-hover group flex items-center gap-4 p-4 md:flex-col md:items-start md:p-5'>
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${isDocument ? 'bg-emerald-50 text-doc' : 'bg-amber-50 text-quiz'}`}>
              <Icon className='h-5 w-5' strokeWidth={2.25} aria-hidden='true' />
            </span>
            <span className='min-w-0 flex-1 md:w-full'>
              <span className='line-clamp-2 text-sm font-bold text-foreground wrap-anywhere md:min-h-10'>{item.title}</span>
              <span className='mt-1 flex items-center justify-between gap-2 text-xs font-medium text-slate-600'>
                {isDocument ? `Opened ${timeAgo(item.at)}` : 'Quiz not taken yet'}
                <ArrowRight className='h-4 w-4 shrink-0 text-emerald-700 transition-[translate] duration-300 ease-out-soft group-hover:translate-x-1' aria-hidden='true' />
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  </section>
);

export default ContinueLearning;
