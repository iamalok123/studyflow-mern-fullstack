import React, { ReactNode } from 'react';

interface PanelProps {
  title: string;
  aside?: ReactNode;
  className?: string;
  index?: number;
  children: ReactNode;
}

const Panel: React.FC<PanelProps> = ({ title, aside, className = '', index = 0, children }) => (
  <section className={`rise app-panel min-w-0 p-5 sm:p-6 ${className}`} style={{ '--i': index } as React.CSSProperties} aria-label={title}>
    <div className='mb-5 flex items-center justify-between gap-3'>
      <h2 className='text-lg font-semibold tracking-tight text-foreground'>{title}</h2>
      {aside}
    </div>
    {children}
  </section>
);

export default Panel;
