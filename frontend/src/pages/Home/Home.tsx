import PublicHeader from '@/components/home/PublicHeader';
import SiteFooter from '@/components/home/SiteFooter';
import HeroSection from '@/components/home/HeroSection';
import HowItWorks from '@/components/home/HowItWorks';
import FeaturesSection from '@/components/home/FeaturesSection';
import TutorSection from '@/components/home/TutorSection';
import WeekSection from '@/components/home/WeekSection';

export default function Home() {
  return (
    <div className='min-h-dvh bg-background'>
      <PublicHeader />
      <main className='overflow-x-clip'>
        <HeroSection />
        <HowItWorks />
        <FeaturesSection />
        <TutorSection />
        <WeekSection />
      </main>
      <SiteFooter />
    </div>
  );
}
