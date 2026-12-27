import { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';

/** Eyebrow, title and lead used by every home section. */
const SectionHeading = ({ eyebrow, title, children, center = true }: { eyebrow: string; title: string; children?: ReactNode; center?: boolean }) => (
  <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'}>
    <Badge variant='outline' className='rounded-full border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800'>{eyebrow}</Badge>
    <h2 className='mt-4 text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl'>{title}</h2>
    {children && <p className='mt-4 text-base leading-7 text-muted-foreground'>{children}</p>}
  </div>
);

export default SectionHeading;
