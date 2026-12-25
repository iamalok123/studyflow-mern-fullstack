import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skeleton rounded-xl ${className}`} aria-hidden="true" />
);

/** Placeholder with the same shape as the card grids, so nothing jumps when data arrives. */
export const CardGridSkeleton: React.FC<{ count?: number; height?: string }> = ({ count = 6, height = 'h-52' }) => (
  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading">
    {Array.from({ length: count }, (_, index) => (
      <Skeleton key={index} className={`${height} rounded-2xl`} />
    ))}
  </div>
);

export const PageSkeleton: React.FC = () => (
  <div className="app-page space-y-6" role="status" aria-label="Loading page">
    <Skeleton className="h-9 w-56" />
    <Skeleton className="h-40 w-full rounded-2xl" />
    <div className="grid gap-5 md:grid-cols-3">
      <Skeleton className="h-36 rounded-2xl" />
      <Skeleton className="h-36 rounded-2xl" />
      <Skeleton className="h-36 rounded-2xl" />
    </div>
  </div>
);
