import React, { ElementType } from 'react';
import { FileText, Plus } from 'lucide-react';
import Button from './Button';

interface EmptyStateProps {
  onActionClick?: () => void;
  title: string;
  description: string;
  buttonText?: string;
  icon?: ElementType;
}

const EmptyState: React.FC<EmptyStateProps> = ({ onActionClick, title, description, buttonText, icon: Icon = FileText }) => (
  <div className='rise flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-200 bg-[#EEF6F2]/60 px-6 py-14 text-center'>
    {/* Two sheets fanned behind the icon hint at the content that will live here. */}
    <div className='relative mb-6 h-20 w-20' aria-hidden='true'>
      <div className='absolute inset-2 -rotate-12 rounded-2xl border border-emerald-200 bg-emerald-100' />
      <div className='absolute inset-2 rotate-12 rounded-2xl border border-emerald-200 bg-emerald-50' />
      <div className='pop absolute inset-2 grid place-items-center rounded-2xl border border-emerald-200 bg-white text-emerald-700 shadow-sm'>
        <Icon className='h-8 w-8' strokeWidth={1.75} />
      </div>
    </div>
    <h3 className='mb-2 text-xl font-black text-slate-950'>{title}</h3>
    <p className='max-w-md text-sm font-medium leading-relaxed text-slate-600'>{description}</p>
    {onActionClick && buttonText && (
      <Button onClick={onActionClick} className='mt-6'>
        <Plus size={16} strokeWidth={2.5} aria-hidden='true' />
        {buttonText}
      </Button>
    )}
  </div>
);

export default EmptyState;
