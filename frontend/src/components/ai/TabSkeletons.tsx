import React from 'react';
import { CardGridSkeleton, Skeleton } from '../ui/Skeleton';

/** Placeholders shaped like the tab they stand in for, so nothing jumps when its code arrives. */
export const PanelSkeleton: React.FC = () => (
  <Skeleton className="h-[calc(100dvh-10rem)] min-h-104 w-full rounded-2xl sm:h-[calc(100dvh-13rem)]" />
);

export const ActionsSkeleton: React.FC = () => (
  <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
    <Skeleton className="h-44 rounded-2xl" />
    <Skeleton className="h-44 rounded-2xl" />
  </div>
);

export const ListSkeleton: React.FC = () => (
  <div className="space-y-6">
    <Skeleton className="h-11 w-60" />
    <CardGridSkeleton count={3} height="h-40" />
  </div>
);
