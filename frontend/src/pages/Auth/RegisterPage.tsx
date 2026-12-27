import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Lock, Mail, ShieldCheck, User } from 'lucide-react';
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

const RegisterPage = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const needsCheck = Boolean(turnstileSiteKey());
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    if (password.length < 8) return setError('Password must be at least 8 characters long.');
    if (password !== confirm) return setError('The two passwords do not match.');
    setError('');
    setLoading(true);
    try {
      await authService.register(username, email, password, token ?? undefined);
      toast.success('Account created. Please sign in.');
      navigate('/login');
    } catch (failure) {
      setError(problem(failure, 'Sign-up failed. Please check your details.'));
      setResetKey((key) => key + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async (credentialResponse: any) => {
    setError('');
    setLoading(true);
    try {
      const response = await authService.googleLogin(credentialResponse.credential);
      login(response.data.user, response.data.token);
      preloadRoute('/dashboard');
      toast.success('Signed up with Google!');
      navigate('/dashboard');
    } catch (failure) {
      setError(problem(failure, 'Google sign-up failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title='Create your account'
      subtitle='Free to start. Upload your first PDF in under a minute.'
      footer={<>Already have an account? <Link to='/login' className='font-semibold text-brand-strong'>Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className='grid gap-3.5'>
        <AuthField id='username' label='Username' icon={User} value={username} onChange={(event) => setUsername(event.target.value)} required minLength={3} autoComplete='username' placeholder='e.g. alex_studies' />
        <AuthField id='email' label='Email' icon={Mail} type='email' value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete='email' placeholder='you@example.com' />
        <div className='grid gap-3.5 sm:grid-cols-2'>
        <AuthField id='password' label='Password' icon={Lock} type='password' value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete='new-password' placeholder='8+ characters' />
        <AuthField id='confirm-password' label='Confirm password' icon={ShieldCheck} type='password' value={confirm} onChange={(event) => setConfirm(event.target.value)} required autoComplete='new-password' placeholder='Type it again' />
        </div>
        <TurnstileWidget onToken={setToken} resetKey={resetKey} />
        {error && <p role='alert' className='rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700'>{error}</p>}
        <Button type='submit' size='lg' disabled={loading || (needsCheck && !token)} className='mt-1 h-11 w-full rounded-full hover:bg-primary'>
          {loading ? <><Loader2 className='animate-spin' aria-hidden='true' /> Creating account</> : <>Create account <ArrowRight aria-hidden='true' /></>}
        </Button>
      </form>
      <GoogleSignIn text='signup_with' onSuccess={handleGoogle} onError={() => setError('Google sign-up failed. Please try again.')} />
    </AuthLayout>
  );
};

export default RegisterPage;
