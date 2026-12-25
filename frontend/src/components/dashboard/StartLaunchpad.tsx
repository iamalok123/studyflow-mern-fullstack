import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileUp, FolderPlus, GraduationCap } from 'lucide-react';

const STEPS = [
  {
    path: '/documents?new=1',
    icon: FileUp,
    title: 'Upload Study Notes',
    text: 'Bring textbook PDFs or lecture slides to chat with them and get cited answers.',
    action: 'Upload Document',
    tile: 'bg-doc',
    link: 'text-emerald-800',
  },
  {
    path: '/workspaces?new=1',
    icon: FolderPlus,
    title: 'Create a Workspace',
    text: 'Group documents by course or subject to connect ideas across them.',
    action: 'New Workspace',
    tile: 'bg-slate-950',
    link: 'text-slate-900',
  },
  {
    path: '/flashcards',
    icon: GraduationCap,
    title: 'Review Flashcards',
    text: 'Reinforce key terms and formulas with cards made from your own notes.',
    action: 'Explore Decks',
    tile: 'bg-card',
    link: 'text-indigo-800',
  },
];

/** Shown in place of recent activity until there is some. */
const StartLaunchpad: React.FC = () => (
  <section aria-label='Getting started' className='rise app-panel p-5 sm:p-8' style={{ '--i': 4 } as React.CSSProperties}>
    <h2 className='text-xl font-black tracking-tight text-slate-950 sm:text-2xl'>Your Learning Journey Starts Here</h2>
    <p className='mt-2 max-w-xl text-sm leading-relaxed text-slate-600'>
      Three steps from a PDF to remembering what is in it. Your streak and progress appear here as you go.
    </p>
    <ol className='mt-6 grid gap-4 md:grid-cols-3'>
      {STEPS.map(({ path, icon: Icon, title, text, action, tile, link }) => (
        <li key={path}>
          <Link to={path} className='app-panel-hover group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5'>
            <span className={`mb-4 grid h-11 w-11 place-items-center rounded-xl text-white transition-[rotate] duration-300 ease-out-soft group-hover:-rotate-6 ${tile}`}>
              <Icon className='h-5 w-5' strokeWidth={2.25} aria-hidden='true' />
            </span>
            <h3 className='text-base font-bold text-slate-950'>{title}</h3>
            <p className='mb-4 mt-1 text-sm leading-relaxed text-slate-600'>{text}</p>
            <span className={`mt-auto flex items-center gap-1.5 text-sm font-bold ${link}`}>
              <span>{action}</span>
              <ArrowRight className='h-4 w-4 transition-[translate] duration-300 ease-out-soft group-hover:translate-x-1' aria-hidden='true' />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  </section>
);

export default StartLaunchpad;
