import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { useAuth } from '../../context/useAuth';
import Reveal from './Reveal';
import Ribbons from './motion/Ribbons';
import SectionHeading from './SectionHeading';

const FAQS = [
  { q: 'Is StudyFlow free?', a: 'Yes. Create an account and start uploading PDFs at no cost.' },
  { q: 'What files can I upload?', a: 'PDFs up to 10 MB. Text-based PDFs work best; scanned pages upload too, but there is less text to search.' },
  { q: 'Are the answers always right?', a: 'They come from your document and cite the page, so you can check them. Treat them as study aids and verify anything important.' },
  { q: 'Who can see my documents?', a: 'Only you. Files are stored privately and are used only to power your own study features.' },
  { q: 'Does it work on my phone?', a: 'Yes. Every page is built for phones, tablets and desktops, in light or dark mode.' },
];

const FaqSection = () => {
  const { isAuthenticated } = useAuth();
  return (
    <>
      <section id='faq' className='scroll-mt-20 py-20 sm:py-28'>
        <div className='mx-auto max-w-3xl px-4 sm:px-6'>
          <SectionHeading eyebrow='FAQ' title='Questions people ask first' />
          <Reveal>
            <Accordion type='single' collapsible className='mt-12 rounded-3xl border border-border bg-card px-5 sm:px-7'>
              {FAQS.map((faq) => (
                <AccordionItem key={faq.q} value={faq.q}>
                  <AccordionTrigger className='py-5 text-base font-medium hover:no-underline'>{faq.q}</AccordionTrigger>
                  <AccordionContent className='pb-5 text-base leading-7 text-muted-foreground'>{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      <section className='px-4 pb-20 sm:px-6 sm:pb-28'>
        <Reveal>
          <div className='relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-border bg-card px-6 py-16 text-center sm:py-20'>
            <Ribbons className='absolute inset-0 -z-10 h-full w-full opacity-60' />
            <div className='absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_50%_50%,var(--card)_30%,transparent)]' aria-hidden='true' />
            <h2 className='mx-auto max-w-2xl text-4xl font-medium tracking-tight text-balance text-foreground sm:text-5xl'>What do you want to learn this week?</h2>
            <p className='mx-auto mt-4 max-w-lg text-lg text-muted-foreground'>Upload one PDF and have a summary, flashcards and a quiz in minutes.</p>
            <Button asChild size='lg' className='group mt-8'>
              <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                {isAuthenticated ? 'Open your dashboard' : 'Start free'}
                <ArrowRight className='transition-transform duration-200 group-hover:translate-x-0.5' />
              </Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
};

export default FaqSection;
