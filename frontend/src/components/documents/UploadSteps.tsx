import React from 'react';
import { Check } from 'lucide-react';
import Spinner from '../common/Spinner';
import type { UploadProgress, UploadStep } from './useDocumentUpload';

const STAGES: { label: string; steps: UploadStep[] }[] = [
  { label: 'Reading', steps: ['reading'] },
  { label: 'Uploading', steps: ['signing', 'uploading'] },
  { label: 'Indexing', steps: ['saving'] },
];

const describe = ({ step, percent, detail }: UploadProgress) => {
  if (step === 'reading') return detail ?? 'Opening your PDF';
  if (step === 'signing') return 'Preparing a secure upload';
  if (step === 'uploading') return `${percent}% stored`;
  return 'Preparing it for chat, flashcards and quizzes';
};

const UploadSteps: React.FC<{ progress: UploadProgress }> = ({ progress }) => {
  const current = STAGES.findIndex((stage) => stage.steps.includes(progress.step));

  return (
    <div className='rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4'>
      <ol className='grid grid-cols-3 gap-2'>
        {STAGES.map((stage, index) => {
          const fill = index < current ? 1 : index > current ? 0 : progress.percent / 100;
          return (
            <li key={stage.label} aria-current={index === current ? 'step' : undefined}>
              <span className={`flex items-center gap-1.5 text-xs font-bold ${index <= current ? 'text-emerald-900' : 'text-slate-500'}`}>
                <span className='grid h-5 w-5 shrink-0 place-items-center'>
                  {index < current && <Check className='pop h-4 w-4 text-emerald-700' strokeWidth={3} aria-hidden='true' />}
                  {index === current && <Spinner inline />}
                  {index > current && <span className='h-2 w-2 rounded-full bg-slate-300' />}
                </span>
                {stage.label}
              </span>
              <span className='mt-2 block h-1.5 overflow-hidden rounded-full bg-emerald-900/10'>
                <span
                  className='block h-full origin-left rounded-full bg-doc transition-[scale] duration-300 ease-out-soft'
                  style={{ scale: `${fill} 1` }}
                />
              </span>
            </li>
          );
        })}
      </ol>
      <p className='mt-3 text-xs font-semibold tabular-nums text-slate-700'>{describe(progress)}</p>
      <p role='status' className='sr-only'>{`Step ${current + 1} of 3: ${STAGES[current]?.label}`}</p>
    </div>
  );
};

export default UploadSteps;
