import React, { ReactNode } from 'react';

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, children }) => (
  <div className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
    <div className='min-w-0'>
      <h1 className='text-2xl font-black tracking-tight text-balance text-slate-950 wrap-anywhere sm:text-3xl'>{title}</h1>
      {subtitle && <p className='mt-1.5 text-sm font-medium text-slate-600'>{subtitle}</p>}
    </div>
    {children && <div className='shrink-0'>{children}</div>}
  </div>
);

export default PageHeader;
