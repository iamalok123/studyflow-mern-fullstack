import { useEffect, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useTheme } from '@/components/theme/ThemeProvider';

declare global {
  interface Window {
    turnstile?: {
      render: (element: HTMLElement, options: Record<string, unknown>) => string;
      reset: (id: string) => void;
      remove: (id: string) => void;
    };
  }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/** The site key, read when needed so a missing key turns the check off. */
export const turnstileSiteKey = (): string => import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

const loadScript = (): Promise<void> =>
  new Promise((resolve, reject) => {
    if (window.turnstile) return resolve();
    let script = document.querySelector<HTMLScriptElement>('script[data-turnstile]');
    if (!script) {
      script = document.createElement('script');
      script.src = SCRIPT_URL;
      script.async = true;
      script.dataset.turnstile = '';
      document.head.appendChild(script);
    }
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener('error', () => reject(new Error('Turnstile failed to load')), { once: true });
  });

interface TurnstileWidgetProps {
  /** Called with a fresh token, or null when it expires or fails. */
  onToken: (token: string | null) => void;
  /** Change it to get a new token, e.g. after a failed login used the old one. */
  resetKey: number;
}

/** Cloudflare's bot check. Renders nothing when no site key is configured. */
const TurnstileWidget = ({ onToken, resetKey }: TurnstileWidgetProps) => {
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const tokenHandler = useRef(onToken);
  tokenHandler.current = onToken;
  const [failed, setFailed] = useState(false);
  const siteKey = turnstileSiteKey();
  const { theme } = useTheme();

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !box.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(box.current, {
          sitekey: siteKey,
          theme,
          size: 'flexible',
          callback: (token: string) => tokenHandler.current(token),
          'expired-callback': () => tokenHandler.current(null),
          'error-callback': () => tokenHandler.current(null),
        });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
      // A new widget means a new token; drop the old one.
      tokenHandler.current(null);
    };
  }, [siteKey, theme]);

  useEffect(() => {
    if (resetKey && widgetId.current) {
      tokenHandler.current(null);
      window.turnstile?.reset(widgetId.current);
    }
  }, [resetKey]);

  if (!siteKey) return null;
  if (failed) {
    return (
      <p role='alert' className='flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-900'>
        <ShieldAlert className='h-4 w-4 shrink-0' aria-hidden='true' />
        Security check could not load. Check your connection or disable blockers for this site, then reload.
      </p>
    );
  }
  return <div ref={box} className='min-h-[65px] w-full' />;
};

export default TurnstileWidget;
