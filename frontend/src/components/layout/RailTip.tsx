import React from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

/** Shows a label beside an icon-only control. */
export const RailTip: React.FC<{ label: string; show: boolean; children: React.ReactElement }> = ({ label, show, children }) =>
  show ? (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side='right' sideOffset={10}>{label}</TooltipContent>
    </Tooltip>
  ) : children;
