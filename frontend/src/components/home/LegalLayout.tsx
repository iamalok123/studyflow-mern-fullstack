import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import PublicHeader from './PublicHeader';
import SiteFooter from './SiteFooter';

export interface LegalSection { heading: string; body: string }

/** Shared frame for the privacy policy and terms. */
const LegalLayout = ({ title, intro, sections }: { title: string; intro: string; sections: LegalSection[] }) => (
  <div className='min-h-dvh bg-background'>
    <PublicHeader />
    <main className='mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16'>
      <Link to='/' className='inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'>
        <ArrowLeft className='h-4 w-4' /> Back to StudyFlow
      </Link>
      <h1 className='mt-6 text-4xl font-bold tracking-tight text-foreground'>{title}</h1>
      <p className='mt-4 text-base leading-7 text-muted-foreground'>{intro}</p>
      <Card className='mt-10 gap-0 rounded-2xl py-0'>
        <CardContent className='divide-y divide-border p-0'>
          {sections.map((section) => (
            <section key={section.heading} className='p-6 sm:p-8'>
              <h2 className='text-lg font-semibold text-foreground'>{section.heading}</h2>
              <p className='mt-2 text-sm leading-7 text-muted-foreground'>{section.body}</p>
            </section>
          ))}
        </CardContent>
      </Card>
    </main>
    <SiteFooter />
  </div>
);

export default LegalLayout;
