import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { useTheme } from '@/components/theme/ThemeProvider';

interface GoogleSignInProps {
  text: 'signin_with' | 'signup_with';
  onSuccess: (response: CredentialResponse) => void;
  onError: () => void;
}

/** "Or continue with Google", shown only when a Google client ID is configured. */
const GoogleSignIn = ({ text, onSuccess, onError }: GoogleSignInProps) => {
  const { theme } = useTheme();
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return null;
  return (
    <>
      <div className='my-4 flex items-center gap-3 text-xs font-medium text-muted-foreground'>
        <span className='h-px flex-1 bg-border' />
        or continue with
        <span className='h-px flex-1 bg-border' />
      </div>
      <div className='mx-auto flex w-full max-w-80 justify-center overflow-hidden'>
        <GoogleLogin onSuccess={onSuccess} onError={onError} shape='rectangular' size='large' width='320' text={text} theme={theme === 'dark' ? 'filled_black' : 'outline'} key={theme} />
      </div>
    </>
  );
};

export default GoogleSignIn;
