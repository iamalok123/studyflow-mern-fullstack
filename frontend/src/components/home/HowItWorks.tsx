import { Brain, Layers, UploadCloud } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const STEPS = [
  { icon: UploadCloud, title: 'Upload a PDF', text: 'Lecture notes, a textbook chapter or a research paper, up to 10 MB.' },
  { icon: Brain, title: 'StudyFlow reads it', text: 'Gemini indexes every page, so answers point back to where they came from.' },
  { icon: Layers, title: 'Study your way', text: 'Read the summary, ask questions, review flashcards and take quizzes.' },
];

const HowItWorks = () => (
  <section id='how-it-works' className='scroll-mt-20 border-y border-border bg-card py-20 sm:py-24'>
    <div className='mx-auto max-w-6xl px-4 sm:px-6'>
      <SectionHeading eyebrow='How it works' title='From PDF to practice in three steps'>
        No setup and no copying text around. Everything starts from the file you already have.
      </SectionHeading>
      <ol className='mt-14 grid gap-5 md:grid-cols-3'>
        {STEPS.map(({ icon: Icon, title, text }, index) => (
          <Reveal key={title} delay={index * 80}>
            <li className='relative h-full rounded-2xl border border-border bg-background p-6'>
              <div className='flex items-center justify-between'>
                <span className='grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700'><Icon className='h-5 w-5' /></span>
                <span className='text-sm font-semibold text-muted-foreground tabular-nums'>0{index + 1}</span>
              </div>
              <h3 className='mt-5 text-lg font-semibold text-foreground'>{title}</h3>
              <p className='mt-2 text-sm leading-6 text-muted-foreground'>{text}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </div>
  </section>
);

export default HowItWorks;
