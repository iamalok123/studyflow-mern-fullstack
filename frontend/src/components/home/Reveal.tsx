import { ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/** Fades content up once, the first time it scrolls into view. */
const Reveal = ({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return setShown(true);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        observer.disconnect();
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn('transition-[opacity,translate] duration-500 ease-out-soft', shown ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0', className)}
    >
      {children}
    </div>
  );
};

export default Reveal;
