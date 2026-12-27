import React from 'react';
import { CloudOff, RotateCcw } from 'lucide-react';
import { errorMessage } from '../../lib/format';
import Button from './Button';

interface LoadErrorProps {
  title: string;
  error: any;
  onRetry: () => void;
  children?: React.ReactNode;
}

const LoadError: React.FC<LoadErrorProps> = ({ title, error, onRetry, children }) => (
  <div role='alert' className='app-panel mx-auto flex max-w-lg flex-col items-center px-6 py-12 text-center'>
    <span className='mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-700'>
      <CloudOff className='h-7 w-7' strokeWidth={1.75} aria-hidden='true' />
    </span>
    <h2 className='text-xl font-bold text-foreground'>{title}</h2>
    <p className='mb-6 mt-2 text-sm leading-relaxed text-muted-foreground'>{errorMessage(error, 'Check your connection and try again.')}</p>
    <div className='flex flex-wrap items-center justify-center gap-3'>
      <Button onClick={onRetry}>
        <RotateCcw className='h-4 w-4' strokeWidth={2.5} aria-hidden='true' /> Try Again
      </Button>
      {children}
    </div>
  </div>
);

export default LoadError;
