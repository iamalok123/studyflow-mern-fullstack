import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from './ThemeProvider';

/** Sun in dark mode, moon in light mode; the icons roll as they swap. */
const ThemeToggle = ({ className }: { className?: string }) => {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type='button'
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn('press relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-card text-foreground shadow-xs transition-colors hover:border-emerald-400', className)}
    >
      <Sun className={cn('absolute h-[18px] w-[18px] transition-[rotate,scale,opacity] duration-500 ease-out-soft', dark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0')} aria-hidden='true' />
      <Moon className={cn('absolute h-[18px] w-[18px] transition-[rotate,scale,opacity] duration-500 ease-out-soft', dark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100')} aria-hidden='true' />
    </button>
  );
};

export default ThemeToggle;
