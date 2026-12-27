import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import AuthField from '@/components/auth/AuthField';
import AuthLayout from '@/components/auth/AuthLayout';
import GoogleSignIn from '@/components/auth/GoogleSignIn';
import TurnstileWidget, { turnstileSiteKey } from '@/components/auth/TurnstileWidget';
import { useAuth } from '../../context/useAuth';
import authService from '../../services/authService';
import { preloadRoute } from '../../lib/routes';

const problem = (error: any, fallback: string): string => error?.error || error?.message || fallback;

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const needsCheck = Boolean(turnstileSiteKey());
  const navigate = useNavigate();
  const { login } = useAuth();

  const finish = (response: any, message: string) => {
    const { token: jwt, user } = response.data;
    login(user, jwt);
    // Start loading the dashboard's data now, alongside the page change.
    preloadRoute('/dashboard');
    toast.success(message);
    navigate('/dashboard');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      finish(await authService.login(email, password, token ?? undefined), 'Welcome back!');
    } catch (failure) {
      setError(problem(failure, 'Login failed. Please check your email and password.'));
      // Cloudflare tokens work once, so the next attempt needs a new one
      setResetKey((key) => key + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async (credentialResponse: any) => {
    setError('');
    setLoading(true);
    try {
      finish(await authService.googleLogin(credentialResponse.credential), 'Signed in with Google!');
    } catch (failure) {
      setError(problem(failure, 'Google sign-in failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title='Welcome back'
      subtitle='Sign in to pick up where you left off.'
      footer={<>New to StudyFlow? <Link to='/register' className='font-semibold text-brand-strong'>Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className='grid gap-3.5'>
        <AuthField id='email' label='Email' icon={Mail} type='email' value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete='email' placeholder='you@example.com' />
        <AuthField id='password' label='Password' icon={Lock} type='password' value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete='current-password' placeholder='Your password' />
        <TurnstileWidget onToken={setToken} resetKey={resetKey} />
        {error && <p role='alert' className='rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700'>{error}</p>}
        <Button type='submit' size='lg' disabled={loading || (needsCheck && !token)} className='mt-1 h-11 w-full rounded-full hover:bg-primary'>
          {loading ? <><Loader2 className='animate-spin' aria-hidden='true' /> Signing in</> : <>Sign in <ArrowRight aria-hidden='true' /></>}
        </Button>
      </form>
      <GoogleSignIn text='signin_with' onSuccess={handleGoogle} onError={() => setError('Google sign-in failed. Please try again.')} />
    </AuthLayout>
  );
};

export default LoginPage;
