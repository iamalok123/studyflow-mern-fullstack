import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/home/BrandMark';
import { useAuth } from '../context/useAuth';

const NotFoundPage = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className='flex min-h-dvh flex-col bg-background px-5 py-6 sm:px-10'>
      <BrandMark />
      <main className='rise mx-auto flex max-w-md flex-1 flex-col items-center justify-center text-center'>
        <span className='grid h-14 w-14 place-items-center rounded-2xl border border-border bg-card text-emerald-700 shadow-xs'><Compass className='h-6 w-6' /></span>
        <p className='mt-6 text-sm font-semibold text-emerald-700'>404</p>
        <h1 className='mt-2 text-3xl font-bold tracking-tight text-foreground'>This page doesn't exist</h1>
        <p className='mt-3 text-sm leading-6 text-muted-foreground'>The link may be old or mistyped. Let's get you back to studying.</p>
        <div className='mt-8 flex flex-col gap-3 sm:flex-row'>
          <Button asChild size='lg'>
            <Link to={isAuthenticated ? '/dashboard' : '/'}><Home /> {isAuthenticated ? 'Go to dashboard' : 'Go home'}</Link>
          </Button>
          <Button size='lg' variant='outline' onClick={() => window.history.back()}><ArrowLeft /> Go back</Button>
        </div>
      </main>
    </div>
  );
};

export default NotFoundPage;
