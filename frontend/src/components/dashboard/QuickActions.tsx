import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, BrainCircuit, MessageCircle, Network } from 'lucide-react';
import { preloadOnIntent } from '../layout/preloadOnIntent';

const ACTIONS = [
  { label: 'Ask a question', tab: 'Chat', icon: MessageCircle, color: 'text-doc' },
  { label: 'Make flashcards', tab: 'Flashcards', icon: BookOpen, color: 'text-card' },
  { label: 'Test yourself', tab: 'Quizzes', icon: BrainCircuit, color: 'text-quiz' },
  { label: 'Draw a mindmap', tab: 'Mindmap', icon: Network, color: 'text-doc' },
];

/** AI tools for the document the user opened last. */
const QuickActions: React.FC<{ documentPath: string }> = ({ documentPath }) => (
  <section aria-label='Quick AI actions' className='rise' style={{ '--i': 5 } as React.CSSProperties}>
    <h2 className='mb-3 text-lg font-black tracking-tight text-slate-950'>Work on your latest document</h2>
    <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
      {ACTIONS.map(({ label, tab, icon: Icon, color }) => (
        <Link
          key={tab}
          to={`${documentPath}?tab=${tab}`}
          {...preloadOnIntent(documentPath)}
          className='press group flex min-h-12 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-900 hover:border-emerald-300'
        >
          <Icon className={`h-5 w-5 shrink-0 transition-[scale] duration-300 ease-out-soft group-hover:scale-115 ${color}`} strokeWidth={2.25} aria-hidden='true' />
          {label}
        </Link>
      ))}
    </div>
  </section>
);

export default QuickActions;
