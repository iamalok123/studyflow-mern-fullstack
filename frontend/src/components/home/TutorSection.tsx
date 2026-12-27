import { Bot, Check, Quote } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const POINTS = ['Grounded in your document, not the open web', 'Cites the page so you can check it', 'Remembers the conversation for follow-ups'];

const TutorSection = () => (
  <section id='ai-tutor' className='scroll-mt-20 bg-primary py-20 text-white sm:py-24'>
    <div className='mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2'>
      <div>
        <span className='text-sm font-semibold text-emerald-300'>AI tutor</span>
        <h2 className='mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl'>A tutor that has read your notes</h2>
        <p className='mt-4 text-base leading-7 text-slate-300'>Ask the question you would ask in office hours. StudyFlow answers from the PDF you uploaded and shows you where.</p>
        <ul className='mt-7 grid gap-3'>
          {POINTS.map((point) => (
            <li key={point} className='flex items-center gap-3 text-sm text-slate-200'>
              <span className='grid h-6 w-6 place-items-center rounded-full bg-emerald-400/15 text-emerald-300'><Check className='h-3.5 w-3.5' /></span>
              {point}
            </li>
          ))}
        </ul>
      </div>
      <Reveal>
        <div className='rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm sm:p-6' aria-hidden='true'>
          <div className='flex justify-end'>
            <p className='max-w-[85%] rounded-2xl rounded-br-md bg-emerald-500 px-4 py-3 text-sm text-emerald-950'>What's the difference between mitosis and meiosis, in one line each?</p>
          </div>
          <div className='mt-4 flex gap-3'>
            <Avatar className='h-8 w-8'><AvatarFallback className='bg-white/10 text-emerald-300'><Bot className='h-4 w-4' /></AvatarFallback></Avatar>
            <div className='max-w-[85%] rounded-2xl rounded-tl-md bg-white/[0.07] px-4 py-3 text-sm leading-6 text-slate-200'>
              <p><b className='text-white'>Mitosis</b> makes two identical cells for growth and repair.</p>
              <p className='mt-1'><b className='text-white'>Meiosis</b> makes four varied sex cells with half the chromosomes.</p>
              <p className='mt-3 flex items-center gap-1.5 text-xs text-emerald-300'><Quote className='h-3 w-3' /> Biology notes, pages 7–9</p>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

export default TutorSection;
