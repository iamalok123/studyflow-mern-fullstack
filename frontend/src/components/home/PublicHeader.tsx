import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import ThemeToggle from '@/components/theme/ThemeToggle';
import { cn } from '@/lib/utils';
import { useAuth } from '../../context/useAuth';
import BrandMark from './BrandMark';

const LINKS = [
  { name: 'How it works', id: 'how-it-works' },
  { name: 'Features', id: 'features' },
  { name: 'See it work', id: 'demo' },
  { name: 'AI tutor', id: 'ai-tutor' },
  { name: 'FAQ', id: 'faq' },
];

/** Which home section is in the middle of the screen. */
const useActiveSection = () => {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id));
    }, { rootMargin: '-45% 0px -50% 0px' });
    LINKS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);
  return active;
};

const useScrolled = () => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return scrolled;
};

/** Floating pill navigation for the home and legal pages. */
const PublicHeader = () => {
  const { isAuthenticated } = useAuth();
  const active = useActiveSection();
  const scrolled = useScrolled();

  const actions = isAuthenticated ? (
    <Button asChild className='rounded-full px-5'><Link to='/dashboard'>Dashboard</Link></Button>
  ) : (
    <>
      <Button asChild variant='ghost' className='rounded-full'><Link to='/login'>Log in</Link></Button>
      <Button asChild className='rounded-full px-5'><Link to='/register'>Get started</Link></Button>
    </>
  );

  return (
    <header className='sticky top-0 z-40 px-3 pt-3 sm:px-4 sm:pt-4'>
      <div className={cn(
        'mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border pr-2 pl-4 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300',
        scrolled ? 'border-border bg-background/80 shadow-[0_18px_50px_-20px_rgba(15,23,42,0.25)]' : 'border-border/60 bg-background/50',
      )}>
        <BrandMark />
        <nav aria-label='Main' className='hidden items-center gap-1 lg:flex'>
          {LINKS.map((link) => {
            const current = active === link.id;
            return (
              <a
                key={link.id}
                href={`/#${link.id}`}
                aria-current={current ? 'true' : undefined}
                className={cn('relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200', current ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground')}
              >
                {link.name}
                <span className={cn('absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand transition-opacity duration-200', current ? 'opacity-100' : 'opacity-0')} aria-hidden='true' />
              </a>
            );
          })}
        </nav>
        <div className='hidden items-center gap-1.5 lg:flex'>
          <ThemeToggle />
          {actions}
        </div>

        <div className='flex items-center gap-1.5 lg:hidden'>
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant='outline' size='icon' className='rounded-full' aria-label='Open menu'><Menu /></Button>
            </SheetTrigger>
            <SheetContent side='right' className='w-[min(20rem,85vw)] gap-0 p-6'>
              <SheetTitle className='sr-only'>Menu</SheetTitle>
              <BrandMark />
              <nav aria-label='Mobile' className='mt-8 grid gap-1'>
                {LINKS.map((link) => (
                  <SheetClose asChild key={link.id}>
                    <a href={`/#${link.id}`} className='rounded-xl px-3 py-3 text-base font-medium text-foreground hover:bg-secondary'>{link.name}</a>
                  </SheetClose>
                ))}
              </nav>
              <div className='mt-8 grid gap-2 [&>*]:w-full'>{actions}</div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default PublicHeader;
