import { ReactNode, useRef } from 'react';
import { cn } from '@/lib/utils';

/** A card with a soft light that follows the pointer. */
const SpotlightCard = ({ children, className }: { children: ReactNode; className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const move = (event: React.PointerEvent) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    ref.current!.style.setProperty('--x', `${event.clientX - box.left}px`);
    ref.current!.style.setProperty('--y', `${event.clientY - box.top}px`);
  };
  return (
    <div
      ref={ref}
      onPointerMove={move}
      className={cn(
        'group/spot relative overflow-hidden rounded-3xl border border-border bg-card transition-[border-color,translate] duration-300 hover:-translate-y-1 hover:border-emerald-400/50',
        "before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-300 before:content-[''] before:[background:radial-gradient(420px_circle_at_var(--x,50%)_var(--y,50%),color-mix(in_oklab,var(--brand)_16%,transparent),transparent_60%)] hover:before:opacity-100",
        className
      )}
    >
      {children}
    </div>
  );
};

export default SpotlightCard;
