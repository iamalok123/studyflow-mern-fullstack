import React from 'react';
import { Link } from 'react-router-dom';
import { BrainCircuit, FileText } from 'lucide-react';
import { timeAgo } from '../../lib/format';
import { preloadOnIntent } from '../layout/preloadOnIntent';
import type { ActivityItem } from './activity';

const describe = (item: ActivityItem) => {
  if (item.kind === 'document') return 'Accessed Document : ';
  return item.isOpenQuiz ? 'Generated Quiz : ' : 'Completed Quiz : ';
};

const RecentActivity: React.FC<{ items: ActivityItem[] }> = ({ items }) => (
  <ol className='relative -mx-2'>
    <span className='absolute bottom-7 left-6.5 top-7 w-px bg-slate-200' aria-hidden='true' />
    {items.map((item) => {
      const Icon = item.kind === 'document' ? FileText : BrainCircuit;
      return (
        <li key={`${item.kind}-${item.id}`}>
          <Link to={item.path} {...preloadOnIntent(item.path)} className='relative flex min-h-14 items-center gap-3 rounded-xl px-2 py-2 transition-colors duration-200 hover:bg-emerald-50'>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-white ring-4 ring-white ${item.kind === 'document' ? 'bg-doc' : 'bg-quiz'}`}>
              <Icon className='h-4 w-4' strokeWidth={2.25} aria-hidden='true' />
            </span>
            <p className='min-w-0 flex-1 truncate text-sm font-medium text-slate-600'>
              {describe(item)}
              <span className='font-bold text-foreground'>{item.title}</span>
            </p>
            <time dateTime={item.at} className='shrink-0 text-xs font-medium text-slate-600'>{timeAgo(item.at)}</time>
          </Link>
        </li>
      );
    })}
  </ol>
);

export default RecentActivity;
