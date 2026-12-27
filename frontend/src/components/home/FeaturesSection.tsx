import { BarChart3, BookOpenCheck, Clock, FileText, Flame, ListChecks, LucideIcon, MessageSquareQuote, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

interface Feature { icon: LucideIcon; title: string; text: string; tone: string; wide?: boolean }

const FEATURES: Feature[] = [
  { icon: Sparkles, title: 'Summaries that keep the structure', text: 'Headings, key terms and the points an exam is likely to ask about, streamed as they are written.', tone: 'bg-emerald-50 text-emerald-700', wide: true },
  { icon: MessageSquareQuote, title: 'Answers with citations', text: 'Every answer links the pages it used.', tone: 'bg-indigo-50 text-indigo-600' },
  { icon: BookOpenCheck, title: 'Spaced-repetition flashcards', text: 'Rate each card and it comes back at the right time.', tone: 'bg-pink-50 text-pink-600' },
  { icon: ListChecks, title: 'Quizzes with explanations', text: 'Pick how many questions; see why each answer is right.', tone: 'bg-amber-50 text-amber-700' },
  { icon: Flame, title: 'Streaks and Daily Review', text: 'One short session a day keeps the streak, and Daily Review picks what to revisit.', tone: 'bg-orange-50 text-orange-600', wide: true },
  { icon: Clock, title: 'Focus timer', text: 'Pomodoro sessions that count toward your streak.', tone: 'bg-sky-50 text-sky-700' },
  { icon: BarChart3, title: 'Progress you can see', text: 'Quiz trends, activity heatmap and cards mastered.', tone: 'bg-violet-50 text-violet-700' },
  { icon: FileText, title: 'Explain any concept', text: 'Type a term and get it explained from your own document.', tone: 'bg-teal-50 text-teal-700' },
];

const FeaturesSection = () => (
  <section id='features' className='scroll-mt-20 py-20 sm:py-24'>
    <div className='mx-auto max-w-6xl px-4 sm:px-6'>
      <SectionHeading eyebrow='Features' title='Everything you need to learn a document'>
        Built around the way revision actually works: understand it, test yourself, come back to it.
      </SectionHeading>
      <div className='mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {FEATURES.map(({ icon: Icon, title, text, tone, wide }, index) => (
          <Reveal key={title} delay={(index % 4) * 60} className={cn(wide && 'lg:col-span-2')}>
            <div className='app-card-hover h-full rounded-2xl border border-border bg-card p-6'>
              <span className={cn('grid h-10 w-10 place-items-center rounded-xl', tone)}><Icon className='h-5 w-5' /></span>
              <h3 className='mt-5 font-semibold text-foreground'>{title}</h3>
              <p className='mt-2 text-sm leading-6 text-muted-foreground'>{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturesSection;
