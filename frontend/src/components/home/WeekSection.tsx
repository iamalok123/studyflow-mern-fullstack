import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '../../context/useAuth';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const WEEK = [
  { day: 'Mon', what: 'Upload the chapter', detail: 'Read the summary on the bus.' },
  { day: 'Tue', what: 'Ask what confused you', detail: 'Three questions, three cited answers.' },
  { day: 'Wed', what: 'First flashcard round', detail: '20 cards, 10 minutes.' },
  { day: 'Thu', what: 'Daily Review', detail: 'Only the cards you missed come back.' },
  { day: 'Fri', what: 'Take a quiz', detail: 'See exactly which topics need work.' },
];

const WeekSection = () => {
  const { isAuthenticated } = useAuth();
  return (
    <section id='week' className='scroll-mt-20 py-20 sm:py-24'>
      <div className='mx-auto max-w-6xl px-4 sm:px-6'>
        <SectionHeading eyebrow='A week with StudyFlow' title='Small sessions that add up'>
          Ten to twenty minutes a day is enough. Your streak keeps count so you don't have to.
        </SectionHeading>
        <ol className='mt-14 grid gap-3 md:grid-cols-5'>
          {WEEK.map(({ day, what, detail }, index) => (
            <Reveal key={day} delay={index * 60}>
              <li className='h-full rounded-2xl border border-border bg-card p-5'>
                <div className='flex items-center justify-between'>
                  <span className='text-xs font-semibold text-muted-foreground uppercase'>{day}</span>
                  <span className='grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-[10px] font-bold text-white'>{index + 1}</span>
                </div>
                <h3 className='mt-4 text-sm font-semibold text-foreground'>{what}</h3>
                <p className='mt-1 text-sm leading-6 text-muted-foreground'>{detail}</p>
              </li>
            </Reveal>
          ))}
        </ol>

        <Reveal>
          <div className='relative mt-20 overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-white sm:px-12'>
            <div className='pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/25 blur-3xl' />
            <h2 className='relative text-3xl font-bold tracking-tight text-balance sm:text-4xl'>Your next exam starts with one PDF.</h2>
            <p className='relative mx-auto mt-4 max-w-lg text-slate-300'>Create a free account and upload your first document in under a minute.</p>
            <Button asChild size='lg' className='group relative mt-8 bg-white text-foreground hover:bg-emerald-50'>
              <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                {isAuthenticated ? 'Open your dashboard' : 'Create free account'}
                <ArrowRight className='transition-transform duration-200 group-hover:translate-x-0.5' />
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default WeekSection;
