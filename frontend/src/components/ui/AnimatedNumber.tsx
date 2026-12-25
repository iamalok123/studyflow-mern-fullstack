import React, { useEffect, useRef } from 'react';

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
}

const prefersReducedMotion = () =>
  typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Counts up to `value` by writing to the DOM node directly, so no React re-render per frame. */
const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ value, suffix = '', duration = 700, className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(0);
  const final = `${value.toLocaleString('en-US')}${suffix}`;

  useEffect(() => {
    const node = ref.current;
    const from = previous.current;
    previous.current = value;
    if (!node || from === value || prefersReducedMotion()) return;

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - Math.pow(1 - progress, 4);
      node.textContent = `${Math.round(from + (value - from) * eased).toLocaleString('en-US')}${suffix}`;
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      node.textContent = final;
    };
  }, [value, suffix, duration, final]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`}>
      {final}
    </span>
  );
};

export default AnimatedNumber;
