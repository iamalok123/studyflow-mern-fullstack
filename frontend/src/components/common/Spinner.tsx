import React from 'react';

interface SpinnerProps {
  className?: string;
  inline?: boolean;
  size?: 'sm' | 'md' | 'lg' | string;
}

const Spinner: React.FC<SpinnerProps> = ({ className = '', inline = false, size }) => {
  const sizeClass = size === 'lg' ? 'h-8 w-8' : size === 'sm' || inline ? 'h-4 w-4' : 'h-6 w-6';
  const spinner = (
    <svg className={`animate-spin ${sizeClass} text-emerald-600 ${className}`.trim()} fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );

  if (inline) return spinner;
  return (
    <div className="flex items-center justify-center p-8" role="status" aria-label="Loading">
      {spinner}
    </div>
  );
};

export default Spinner;
