import { useEffect, useState } from 'react';

/** Keeps an overlay mounted for `exitMs` after it closes, so it can animate out. */
export const usePresence = (isOpen: boolean, exitMs = 160) => {
  const [mounted, setMounted] = useState(isOpen);
  if (isOpen && !mounted) setMounted(true);

  useEffect(() => {
    if (isOpen || !mounted) return;
    const timer = setTimeout(() => setMounted(false), exitMs);
    return () => clearTimeout(timer);
  }, [isOpen, mounted, exitMs]);

  return isOpen || mounted;
};
