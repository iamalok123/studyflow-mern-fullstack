import { useEffect, useState } from 'react';
import { Bot, Check, Quote } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useInView } from './motion/useInView';
import SectionHeading from './SectionHeading';

const POINTS = ['Grounded in your document, not the open web', 'Cites the page so you can check it', 'Remembers the conversation for follow-ups'];

/** The chat plays out once it scrolls into view: question, typing dots, answer. */
const TutorSection = () => {
  const { ref, inView } = useInView<HTMLDivElement>();
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const timers = [400, 1500, 3000].map((ms, index) => window.setTimeout(() => setStage(index + 1), ms));
    return () => timers.forEach(window.clearTimeout);
  }, [inView]);

  return (
    <section id='ai-tutor' className='scroll-mt-20 py-20 sm:py-28'>
      <div className='mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2'>
        <div>
          <SectionHeading eyebrow='AI tutor' title='A tutor that has read your notes' center={false}>
            Ask the question you would ask in office hours. StudyFlow answers from the PDF you uploaded and shows you where.
          </SectionHeading>
          <ul className='mt-8 grid gap-3'>
            {POINTS.map((point) => (
              <li key={point} className='flex items-center gap-3 text-foreground'>
                <span className='grid h-6 w-6 place-items-center rounded-full bg-emerald-500/15 text-emerald-700'><Check className='h-3.5 w-3.5' /></span>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div ref={ref} className='panel-sheen rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-6' aria-hidden='true'>
          <div className='min-h-72'>
            {stage >= 1 && (
              <div className='rise flex justify-end'>
                <p className='max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm text-primary-foreground'>What's the difference between mitosis and meiosis, in one line each?</p>
              </div>
            )}
            {stage >= 2 && (
              <div className='rise mt-4 flex gap-3'>
                <Avatar className='h-8 w-8'><AvatarFallback className='bg-emerald-500/15 text-emerald-700'><Bot className='h-4 w-4' /></AvatarFallback></Avatar>
                {stage === 2 ? (
                  <span className='flex items-center gap-1 rounded-2xl rounded-tl-md bg-secondary px-4 py-3'>
                    {[0, 1, 2].map((dot) => <span key={dot} className='h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground' style={{ animationDelay: `${dot * 120}ms` }} />)}
                  </span>
                ) : (
                  <div className='rise max-w-[85%] rounded-2xl rounded-tl-md bg-secondary px-4 py-3 text-sm leading-6 text-foreground'>
                    <p><b>Mitosis</b> makes two identical cells for growth and repair.</p>
                    <p className='mt-1'><b>Meiosis</b> makes four varied sex cells with half the chromosomes.</p>
                    <p className='mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700'><Quote className='h-3 w-3' /> Biology notes, pages 7–9</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TutorSection;
