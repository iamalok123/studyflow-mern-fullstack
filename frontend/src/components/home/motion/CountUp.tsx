import { useEffect, useState } from 'react';
import { useInView } from './useInView';

/** Counts up to a number when it scrolls into view. */
const CountUp = ({ to, suffix = '', duration = 1200 }: { to: number; suffix?: string; duration?: number }) => {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return setValue(to);
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, to, duration]);
  return <span ref={ref} className='tabular-nums'>{value}{suffix}</span>;
};

export default CountUp;
