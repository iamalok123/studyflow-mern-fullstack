import React from 'react';
import { deckStats, isQuizDone } from '../../lib/study';
import { formatDate } from '../../lib/format';
import type { IWorkspaceItem } from '../../types/models';

interface WorkspaceGlanceProps {
  workspace: IWorkspaceItem;
  decks?: any[];
  quizzes?: any[];
  onOpen: (tab: string) => void;
}

const cardsLine = (decks: any[]) => {
  const totals = decks.map(deckStats).reduce((sum, deck) => ({ due: sum.due + deck.due, total: sum.total + deck.total }), { due: 0, total: 0 });
  if (!totals.total) return 'None yet';
  return totals.due ? `${totals.due} due for review` : 'All up to date';
};

const quizLine = (quizzes: any[]) => {
  const done = quizzes.filter(isQuizDone);
  if (!quizzes.length) return 'None yet';
  if (!done.length) return 'None taken yet';
  return `${Math.round(done.reduce((sum, quiz) => sum + (quiz.score ?? 0), 0) / done.length)}% average score`;
};

/** What this workspace holds, in one row. Each figure opens its tab. */
const WorkspaceGlance: React.FC<WorkspaceGlanceProps> = ({ workspace, decks, quizzes, onOpen }) => {
  const documents = workspace.documents.length;
  const cards = decks?.reduce((sum, deck) => sum + deckStats(deck).total, 0);
  const figures = [
    { tab: 'documents', label: 'Documents', value: documents, line: documents ? 'In this workspace' : 'None yet', color: 'bg-doc' },
    { tab: 'flashcards', label: 'Flashcards', value: cards ?? '–', line: decks ? cardsLine(decks) : 'Loading', color: 'bg-deck' },
    { tab: 'quizzes', label: 'Quizzes', value: quizzes?.length ?? '–', line: quizzes ? quizLine(quizzes) : 'Loading', color: 'bg-quiz' },
    {
      tab: 'summary',
      label: 'Summary',
      value: workspace.summary ? 'Ready' : 'Not yet',
      line: workspace.summaryGeneratedAt ? formatDate(workspace.summaryGeneratedAt) : 'Generate one',
      color: 'bg-focus',
    },
  ];

  return (
    <div className="app-panel grid grid-cols-2 gap-px overflow-hidden bg-slate-200/70 lg:grid-cols-4">
      {figures.map(({ tab, label, value, line, color }) => (
        <button key={tab} type="button" onClick={() => onOpen(tab)} className="group bg-white px-5 py-4 text-left transition-colors hover:bg-emerald-50/50 focus-visible:-outline-offset-2">
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <span className={`h-2 w-2 rounded-full ${color}`} aria-hidden="true" />
            {label}
          </span>
          <span className="mt-1 block text-2xl font-bold tracking-tight text-foreground tabular-nums">{value}</span>
          <span className="block text-xs font-medium text-slate-600">{line}</span>
        </button>
      ))}
    </div>
  );
};

export default WorkspaceGlance;
