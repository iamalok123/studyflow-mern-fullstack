import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { useAuth } from '../../context/useAuth';
import BrandMark from './BrandMark';

const LINKS = [
  { name: 'How it works', href: '/#how-it-works' },
  { name: 'Features', href: '/#features' },
  { name: 'AI tutor', href: '/#ai-tutor' },
  { name: 'A week with StudyFlow', href: '/#week' },
];

/** Sticky header for the home and legal pages. */
const PublicHeader = () => {
  const { isAuthenticated } = useAuth();
  const actions = isAuthenticated ? (
    <Button asChild><Link to='/dashboard'>Open dashboard</Link></Button>
  ) : (
    <>
      <Button asChild variant='ghost'><Link to='/login'>Log in</Link></Button>
      <Button asChild><Link to='/register'>Get started</Link></Button>
    </>
  );

  return (
    <header className='sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl'>
      <div className='mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6'>
        <BrandMark />
        <nav aria-label='Main' className='hidden items-center gap-1 md:flex'>
          {LINKS.map((link) => (
            <a key={link.name} href={link.href} className='rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground'>
              {link.name}
            </a>
          ))}
        </nav>
        <div className='hidden items-center gap-2 md:flex'>{actions}</div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant='outline' size='icon' className='md:hidden' aria-label='Open menu'><Menu /></Button>
          </SheetTrigger>
          <SheetContent side='right' className='w-[min(20rem,85vw)] gap-0 p-6'>
            <SheetTitle className='sr-only'>Menu</SheetTitle>
            <BrandMark />
            <nav aria-label='Mobile' className='mt-8 grid gap-1'>
              {LINKS.map((link) => (
                <SheetClose asChild key={link.name}>
                  <a href={link.href} className='rounded-xl px-3 py-3 text-base font-medium text-foreground hover:bg-secondary'>{link.name}</a>
                </SheetClose>
              ))}
            </nav>
            <div className='mt-8 grid gap-2 [&>*]:w-full'>{actions}</div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default PublicHeader;
