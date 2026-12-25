import React from 'react';
import { Skeleton } from '../ui/Skeleton';

const DashboardSkeleton: React.FC = () => (
  <div className='app-page space-y-6 pb-10' role='status' aria-label='Loading dashboard'>
    <Skeleton className='h-76 rounded-2xl lg:h-66' />
    <div className='grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4'>
      {[0, 1, 2, 3].map((tile) => <Skeleton key={tile} className='h-44 rounded-2xl' />)}
    </div>
    <div className='grid gap-3 sm:gap-5 md:grid-cols-3'>
      {[0, 1, 2].map((card) => <Skeleton key={card} className='h-19 rounded-2xl md:h-40' />)}
    </div>
    <div className='flex flex-col gap-5 lg:flex-row'>
      <Skeleton className='h-80 rounded-2xl lg:flex-7' />
      <Skeleton className='h-80 rounded-2xl lg:flex-5' />
    </div>
  </div>
);

export default DashboardSkeleton;
