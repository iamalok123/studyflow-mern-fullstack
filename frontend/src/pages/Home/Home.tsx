import PublicHeader from '@/components/home/PublicHeader';
import SiteFooter from '@/components/home/SiteFooter';
import HeroSection from '@/components/home/HeroSection';
import DemoReplay from '@/components/home/DemoReplay';
import FeaturesSection from '@/components/home/FeaturesSection';
import HowItWorks from '@/components/home/HowItWorks';
import TutorSection from '@/components/home/TutorSection';
import FaqSection from '@/components/home/FaqSection';

export default function Home() {
  return (
    <div className='min-h-dvh bg-background'>
      <PublicHeader />
      <main className='overflow-x-clip'>
        <HeroSection />
        <DemoReplay />
        <FeaturesSection />
        <HowItWorks />
        <TutorSection />
        <FaqSection />
      </main>
      <SiteFooter />
    </div>
  );
}
