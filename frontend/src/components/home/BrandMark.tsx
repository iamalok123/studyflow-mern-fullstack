import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

/** The StudyFlow logo and name, linking home. */
const BrandMark = ({ inverted = false }: { inverted?: boolean }) => (
  <Link to='/' className={cn('inline-flex items-center gap-2.5 rounded-lg text-lg font-bold', inverted ? 'text-white' : 'text-foreground')}>
    <span className={cn('grid h-9 w-9 place-items-center rounded-xl', inverted ? 'bg-white/10' : 'bg-primary')}>
      <img src='/logo2.svg' alt='' className='h-5 w-5' />
    </span>
    StudyFlow
  </Link>
);

export default BrandMark;
