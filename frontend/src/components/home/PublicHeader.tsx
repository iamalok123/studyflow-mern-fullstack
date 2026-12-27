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
  { name: 'Demo', id: 'demo' },
  { name: 'Features', id: 'features' },
  { name: 'How it works', id: 'how-it-works' },
  { name: 'AI tutor', id: 'ai-tutor' },
  { name: 'FAQ', id: 'faq' },
];

/** Underlines the section currently in view. */
const useActiveSection = () => {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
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
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return scrolled;
};

/** Sticky header for the home and legal pages. */
const PublicHeader = () => {
  const { isAuthenticated } = useAuth();
  const active = useActiveSection();
  const scrolled = useScrolled();
  const actions = isAuthenticated ? (
    <Button asChild><Link to='/dashboard'>Open dashboard</Link></Button>
  ) : (
    <>
      <Button asChild variant='ghost'><Link to='/login'>Log in</Link></Button>
      <Button asChild><Link to='/register'>Start free</Link></Button>
    </>
  );

  return (
    <header className={cn('sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-300', scrolled ? 'border-border bg-background/75 backdrop-blur-xl' : 'border-transparent bg-transparent')}>
      <div className='mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6'>
        <BrandMark />
        <nav aria-label='Main' className='hidden items-center gap-1 md:flex'>
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={`/#${link.id}`}
              aria-current={active === link.id ? 'true' : undefined}
              className={cn('relative rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:text-foreground', active === link.id ? 'text-foreground' : 'text-muted-foreground')}
            >
              {link.name}
              <span className={cn('absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-brand transition-transform duration-300 ease-out-soft', active === link.id ? 'scale-x-100' : 'scale-x-0')} />
            </a>
          ))}
        </nav>
        <div className='hidden items-center gap-2 md:flex'>
          <ThemeToggle />
          {actions}
        </div>

        <div className='flex items-center gap-2 md:hidden'>
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant='outline' size='icon' aria-label='Open menu'><Menu /></Button>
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
