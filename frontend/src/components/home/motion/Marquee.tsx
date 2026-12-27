import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** An endless row that scrolls sideways and pauses on hover. The second copy is hidden from screen readers. */
const Marquee = ({ children, className, duration = 40, reverse = false }: { children: ReactNode; className?: string; duration?: number; reverse?: boolean }) => (
  <div className={cn('marquee overflow-hidden', className)}>
    <div
      className='marquee-track flex w-max gap-3'
      style={{ '--marquee-duration': `${duration}s`, animationDirection: reverse ? 'reverse' : undefined } as React.CSSProperties}
    >
      <div className='flex shrink-0 gap-3'>{children}</div>
      <div className='flex shrink-0 gap-3' aria-hidden='true'>{children}</div>
    </div>
  </div>
);

export default Marquee;
