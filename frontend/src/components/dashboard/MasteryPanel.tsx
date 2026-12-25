import React from 'react';
import type { IDashboard } from '../../types/models';
import AnimatedNumber from '../ui/AnimatedNumber';
import ProgressRing from '../ui/ProgressRing';
import Panel from './Panel';

const Gauge: React.FC<{ value: number; label: string; detail: string; color: string }> = ({ value, label, detail, color }) => (
  <div className='flex flex-1 flex-col items-center text-center'>
    <ProgressRing value={value} label={label} size={128} stroke={12} color={color}>
      <AnimatedNumber value={value} suffix='%' className='text-3xl font-black tracking-tight text-slate-950' />
    </ProgressRing>
    <p className='mt-3 text-sm font-bold text-slate-900'>{label}</p>
    <p className='text-xs font-medium text-slate-600'>{detail}</p>
  </div>
);

const MasteryPanel: React.FC<{ dashboard: IDashboard; className?: string; index?: number }> = ({ dashboard: { overview }, ...props }) => {
  // Older API versions only report which cards were reviewed.
  const knowsMastery = overview.masteredFlashcards !== undefined;
  const done = (knowsMastery ? overview.masteredFlashcards : overview.reviewedFlashcards) ?? 0;

  return (
    <Panel title='How well you know it' {...props}>
      <div className='flex flex-wrap justify-around gap-6'>
        {overview.totalFlashcards > 0 && (
          <Gauge
            value={Math.round((done / overview.totalFlashcards) * 100)}
            label={knowsMastery ? 'Cards mastered' : 'Cards reviewed'}
            detail={`${done} of ${overview.totalFlashcards}`}
            color='#6366F1'
          />
        )}
        {overview.completedQuizzes > 0 && (
          <Gauge
            value={Math.round(overview.averageScore ?? 0)}
            label='Average quiz score'
            detail={`Across ${overview.completedQuizzes} ${overview.completedQuizzes === 1 ? 'quiz' : 'quizzes'}`}
            color='#D97706'
          />
        )}
      </div>
    </Panel>
  );
};

export default MasteryPanel;
