import { Link } from 'react-router-dom';
import { ArrowRight, Atom, BookOpen, Calculator, Check, Code2, Globe2, Landmark, Leaf, Scale, Sparkles, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '../../context/useAuth';
import Marquee from './motion/Marquee';
import StudyScene from './motion/StudyScene';
import WordsIn from './motion/WordsIn';

const SUBJECTS = [
  { icon: Leaf, label: 'Biology' },
  { icon: Atom, label: 'Organic chemistry' },
  { icon: Landmark, label: 'World history' },
  { icon: Calculator, label: 'Calculus' },
  { icon: TrendingUp, label: 'Economics' },
  { icon: Scale, label: 'Law' },
  { icon: Code2, label: 'Computer science' },
  { icon: BookOpen, label: 'Literature' },
  { icon: Globe2, label: 'Geography' },
];

const HeroSection = () => {
  const { isAuthenticated } = useAuth();
  return (
    <section className='relative isolate -mt-[4.5rem] overflow-hidden pt-[4.5rem] sm:-mt-20 sm:pt-20'>
      {/* Notebook paper and soft colour behind everything */}
      <div className='bg-ruled absolute inset-0 -z-20 mask-[radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)] opacity-70' aria-hidden='true' />
      <div className='aurora absolute -top-24 -left-24 -z-10 h-[26rem] w-[26rem] rounded-full bg-emerald-400/20 blur-3xl' aria-hidden='true' />
      <div className='aurora absolute top-10 right-[-6rem] -z-10 h-[22rem] w-[22rem] rounded-full bg-amber-300/20 blur-3xl' style={{ '--aurora': '22s', animationDelay: '-6s' } as React.CSSProperties} aria-hidden='true' />
      <div className='aurora absolute bottom-0 left-1/3 -z-10 h-[20rem] w-[20rem] rounded-full bg-indigo-400/15 blur-3xl' style={{ '--aurora': '26s', animationDelay: '-12s' } as React.CSSProperties} aria-hidden='true' />

      <div className='mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-10 sm:px-6 md:pt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-8 lg:pt-20'>
        <div>
          <p className='rise inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700'>
            <Sparkles className='h-3.5 w-3.5' /> Your study space for every PDF
          </p>
          <h1 className='mt-6 text-5xl leading-[1.02] font-medium tracking-tight text-balance text-foreground sm:text-6xl lg:text-[4rem]'>
            <WordsIn text='Learn faster from your own notes' accent='faster' />
          </h1>
          <p className='rise mt-6 max-w-xl text-lg leading-8 text-muted-foreground' style={{ animationDelay: '450ms' }}>
            Upload a lecture, chapter or paper. StudyFlow explains it, quizzes you on it and brings it back right before you forget.
          </p>
          <div className='rise mt-8 flex flex-col gap-3 sm:flex-row' style={{ animationDelay: '550ms' }}>
            <Button asChild size='lg' className='group h-12 rounded-full px-7'>
              <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                {isAuthenticated ? 'Open your dashboard' : 'Start learning free'}
                <ArrowRight className='transition-transform duration-200 group-hover:translate-x-0.5' />
              </Link>
            </Button>
            <Button asChild size='lg' variant='outline' className='h-12 rounded-full px-6'><a href='#how-it-works'>See how it works</a></Button>
          </div>
          <ul className='rise mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground' style={{ animationDelay: '650ms' }}>
            {['Free to start', 'Answers cite the page', 'Works on any device'].map((point) => (
              <li key={point} className='flex items-center gap-1.5'><Check className='h-4 w-4 text-emerald-600' /> {point}</li>
            ))}
          </ul>
        </div>
        <StudyScene />
      </div>

      <div className='mx-auto max-w-6xl px-4 pb-14 sm:px-6'>
        <p className='text-center text-xs font-semibold tracking-wider text-muted-foreground uppercase'>Students use it for</p>
        <Marquee className='mt-4' duration={45}>
          {SUBJECTS.map(({ icon: Icon, label }) => (
            <span key={label} className='inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-2 text-sm font-medium whitespace-nowrap text-foreground'>
              <Icon className='h-4 w-4 text-emerald-600' /> {label}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
};

export default HeroSection;
