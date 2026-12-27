import { createContext, ReactNode, useCallback, useContext, useState } from 'react';
import { applyTheme, initialTheme, Theme, THEME_KEY } from './theme';

interface ThemeValue { theme: Theme; toggle: () => void }
const ThemeContext = createContext<ThemeValue>({ theme: 'light', toggle: () => {} });

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const value = initialTheme();
    applyTheme(value);
    return value;
  });

  const toggle = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    const swap = () => {
      applyTheme(next);
      setTheme(next);
    };
    localStorage.setItem(THEME_KEY, next);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    // A soft cross-fade where the browser supports it.
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !reduce) doc.startViewTransition(swap);
    else swap();
  }, [theme]);

  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>;
};

export const useTheme = () => useContext(ThemeContext);
