import { Link } from 'react-router-dom';
import { Github, Linkedin, Twitter } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import BrandMark from './BrandMark';

const COLUMNS = [
  { title: 'Product', links: [{ text: 'How it works', href: '/#how-it-works' }, { text: 'Features', href: '/#features' }, { text: 'AI tutor', href: '/#ai-tutor' }, { text: 'FAQ', href: '/#faq' }] },
  { title: 'Account', links: [{ text: 'Log in', href: '/login' }, { text: 'Create account', href: '/register' }] },
  { title: 'Legal', links: [{ text: 'Privacy Policy', href: '/privacy' }, { text: 'Terms of Service', href: '/terms' }] },
];

const SOCIALS = [
  { icon: Twitter, href: 'https://x.com/_alok_h', label: 'StudyFlow on X' },
  { icon: Linkedin, href: 'https://www.linkedin.com/in/alok-hotta/', label: 'LinkedIn' },
  { icon: Github, href: 'https://github.com/iamalok123', label: 'GitHub' },
];

const FooterLink = ({ text, href }: { text: string; href: string }) =>
  href.startsWith('/#') ? (
    <a href={href} className='text-sm text-muted-foreground transition-colors hover:text-foreground'>{text}</a>
  ) : (
    <Link to={href} className='text-sm text-muted-foreground transition-colors hover:text-foreground'>{text}</Link>
  );

/** Footer for the home and legal pages; every link goes somewhere real. */
const SiteFooter = () => (
  <footer className='border-t border-border bg-card'>
    <div className='mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]'>
      <div className='max-w-xs'>
        <BrandMark />
        <p className='mt-4 text-sm leading-6 text-muted-foreground'>An AI study workspace that turns your PDFs into summaries, answers, flashcards and quizzes.</p>
        <div className='mt-5 flex gap-2'>
          {SOCIALS.map(({ icon: Icon, href, label }) => (
            <a key={href} href={href} target='_blank' rel='noreferrer' aria-label={label} className='grid h-9 w-9 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-300 hover:text-foreground'>
              <Icon className='h-4 w-4' />
            </a>
          ))}
        </div>
      </div>
      {COLUMNS.map((column) => (
        <div key={column.title}>
          <h3 className='text-sm font-semibold text-foreground'>{column.title}</h3>
          <ul className='mt-4 grid gap-3'>
            {column.links.map((link) => <li key={link.text}><FooterLink {...link} /></li>)}
          </ul>
        </div>
      ))}
    </div>
    <Separator />
    <p className='mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground sm:px-6'>© {new Date().getFullYear()} StudyFlow. Built with MERN and Google Gemini.</p>
  </footer>
);

export default SiteFooter;
