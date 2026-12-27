import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Reveal from './Reveal';

const STEPS = [
  { title: 'Upload a PDF', text: 'Lecture notes, a textbook chapter or a paper, up to 10 MB. Scanned pages work too, with less to search.' },
  { title: 'StudyFlow reads it', text: 'Gemini indexes every page, so answers and summaries point back to where they came from.' },
  { title: 'Study your way', text: 'Read the summary, ask questions, review flashcards, take a quiz or open the mind map.' },
  { title: 'Come back daily', text: 'Daily Review brings back what you are about to forget, and your streak keeps count.' },
];

/** Fills the timeline line as the section scrolls past. */
const useScrollFill = () => {
  const list = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const update = () => {
      const box = list.current?.getBoundingClientRect();
      if (!box || !fill.current) return;
      const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - box.top) / box.height));
      fill.current.style.scale = `1 ${progress}`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return { list, fill };
};

const HowItWorks = () => {
  const { list, fill } = useScrollFill();
  return (
    <section id='how-it-works' className='scroll-mt-20 border-y border-border bg-card/40 py-20 sm:py-28'>
      <div className='mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]'>
        <div className='lg:sticky lg:top-28 lg:self-start'>
          <span className='inline-flex items-center gap-2 text-sm font-semibold text-emerald-700'><span className='h-px w-6 bg-emerald-500' /> How it works</span>
          <h2 className='mt-4 text-4xl font-medium tracking-tight text-balance text-foreground sm:text-5xl'>From PDF to practice in four steps</h2>
          <Button asChild size='lg' className='mt-8'><Link to='/register'>Upload your first PDF</Link></Button>
        </div>
        <ol ref={list} className='relative grid gap-12 pl-14'>
          <span className='absolute top-2 bottom-2 left-[17px] w-0.5 rounded-full bg-border' aria-hidden='true' />
          <span ref={fill} className='absolute top-2 bottom-2 left-[17px] w-0.5 origin-top rounded-full bg-linear-to-b from-emerald-400 via-amber-400 to-indigo-500' style={{ scale: '1 0' }} aria-hidden='true' />
          {STEPS.map((step, index) => (
            <Reveal key={step.title}>
              <li className='relative'>
                <span className='absolute top-0 -left-14 grid h-9 w-9 place-items-center rounded-full border border-border bg-background text-sm font-semibold text-foreground shadow-xs'>{index + 1}</span>
                <h3 className='text-2xl font-medium text-foreground'>{step.title}</h3>
                <p className='mt-2 text-base leading-7 text-muted-foreground'>{step.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
