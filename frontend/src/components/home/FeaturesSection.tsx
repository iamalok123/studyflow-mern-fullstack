import { Check, Flame, MessageSquareQuote, Sparkles, Timer } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';
import SpotlightCard from './motion/SpotlightCard';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const FeaturesSection = () => (
  <section id='features' className='scroll-mt-20 py-20 sm:py-28'>
    <div className='mx-auto max-w-6xl px-4 sm:px-6'>
      <SectionHeading eyebrow='Features' title='Everything you need to actually learn it'>
        Understand it, test yourself, come back to it. Each part is built for one of those.
      </SectionHeading>

      <div className='mt-14 grid gap-4 lg:grid-cols-6'>
        <Reveal className='lg:col-span-4'>
          <SpotlightCard className='h-full p-7 sm:p-8'>
            <h3 className='text-2xl font-medium text-foreground'>Answers you can check</h3>
            <p className='mt-2 max-w-md text-muted-foreground'>Ask anything about your PDF. Every answer links the pages it came from, so you can open the source in one click.</p>
            <div className='mt-7 grid gap-3 sm:grid-cols-2'>
              {['What is osmosis, in one line?', 'Compare mitosis and meiosis'].map((q, index) => (
                <div key={q} className='rounded-2xl border border-border bg-background/60 p-4 transition-transform duration-500 group-hover/spot:-translate-y-1' style={{ transitionDelay: `${index * 60}ms` }}>
                  <p className='flex items-center gap-2 text-xs font-semibold text-indigo-600'><MessageSquareQuote className='h-3.5 w-3.5' /> You asked</p>
                  <p className='mt-1.5 text-sm text-foreground'>{q}</p>
                  <p className='mt-3 inline-flex rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-xs font-semibold text-emerald-700'>p. {index ? 14 : 6}</p>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </Reveal>

        <Reveal className='lg:col-span-2' delay={80}>
          <div className='relative h-full overflow-hidden rounded-3xl bg-[#10B981] p-7 text-[#022C22] sm:p-8'>
            <div className='pointer-events-none absolute -right-16 -bottom-16 h-56 w-56 rounded-full bg-[#6EE7B7]/60 blur-2xl' aria-hidden='true' />
            <Flame className='relative h-8 w-8' />
            <h3 className='relative mt-5 text-2xl font-medium'>A streak that keeps you going</h3>
            <p className='relative mt-2 text-[#022C22]/80'>Any study counts: a quiz, a review, a focus session.</p>
            <div className='relative mt-7 flex justify-between'>
              {DAYS.map((day, index) => (
                <span key={index} className='pop grid h-8 w-8 place-items-center rounded-full bg-[#022C22] text-[11px] font-semibold text-[#6EE7B7]' style={{ animationDelay: `${index * 90}ms` }}>
                  {index < 6 ? <Check className='h-4 w-4' strokeWidth={3} /> : day}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal className='lg:col-span-2' delay={60}>
          <SpotlightCard className='h-full p-7'>
            <h3 className='text-xl font-medium text-foreground'>Flashcards on a schedule</h3>
            <p className='mt-2 text-sm text-muted-foreground'>Rate each card; it comes back right before you'd forget it.</p>
            <div className='relative mt-6 h-28'>
              {[2, 1, 0].map((layer) => (
                <div key={layer} className='absolute inset-x-0 top-0 rounded-2xl border border-border bg-card p-4 text-sm font-medium text-foreground shadow-sm transition-transform duration-500 ease-out-soft group-hover/spot:translate-y-[calc(var(--l)*-10px)] group-hover/spot:rotate-[calc(var(--l)*-3deg)]' style={{ '--l': layer, translate: `0 ${layer * 8}px`, scale: `${1 - layer * 0.05}`, zIndex: 3 - layer } as React.CSSProperties}>
                  {layer === 0 ? 'What is ATP?' : '\u00A0'}
                </div>
              ))}
            </div>
          </SpotlightCard>
        </Reveal>

        <Reveal className='lg:col-span-2' delay={120}>
          <SpotlightCard className='h-full p-7'>
            <h3 className='text-xl font-medium text-foreground'>Quizzes that explain</h3>
            <p className='mt-2 text-sm text-muted-foreground'>Pick how many questions. See why each answer is right.</p>
            <div className='mt-6 grid gap-2'>
              {[['Glycolysis', 'w-[92%]'], ['Krebs cycle', 'w-[70%]'], ['ETC', 'w-[48%]']].map(([topic, width]) => (
                <div key={topic} className='grid grid-cols-[5.5rem_1fr] items-center gap-3 text-xs text-muted-foreground'>
                  {topic}
                  <span className='h-2 overflow-hidden rounded-full bg-muted'><span className={`block h-full ${width} origin-left rounded-full bg-amber-500 transition-transform duration-700 ease-out-soft group-hover/spot:scale-x-105`} /></span>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </Reveal>

        <Reveal className='lg:col-span-2' delay={180}>
          <SpotlightCard className='h-full p-7'>
            <h3 className='text-xl font-medium text-foreground'>Summaries and focus</h3>
            <p className='mt-2 text-sm text-muted-foreground'>Streamed summaries, mind maps and a Pomodoro timer that counts toward your streak.</p>
            <div className='mt-6 flex items-center gap-3'>
              <span className='grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500/12 text-emerald-700'><Sparkles className='h-5 w-5' /></span>
              <span className='grid h-12 w-12 place-items-center rounded-2xl bg-pink-500/12 text-pink-600'><Timer className='h-5 w-5' /></span>
              <span className='text-3xl font-semibold text-foreground tabular-nums'>25:00</span>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </div>
  </section>
);

export default FeaturesSection;
