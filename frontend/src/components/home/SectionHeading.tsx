import { ReactNode } from 'react';
import { useInView } from './motion/useInView';

/** Eyebrow, title and lead used by every home section; rises in when it scrolls into view. */
const SectionHeading = ({ eyebrow, title, children, center = true }: { eyebrow: string; title: string; children?: ReactNode; center?: boolean }) => {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`${center ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'} transition-[opacity,translate] duration-700 ease-out-soft ${inView ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
      <span className='inline-flex items-center gap-2 text-sm font-semibold text-emerald-700'>
        <span className='h-px w-6 bg-emerald-500' aria-hidden='true' /> {eyebrow}
      </span>
      <h2 className='mt-4 text-4xl font-medium tracking-tight text-balance text-foreground sm:text-5xl'>{title}</h2>
      {children && <p className='mt-4 text-lg leading-8 text-muted-foreground'>{children}</p>}
    </div>
  );
};

export default SectionHeading;
