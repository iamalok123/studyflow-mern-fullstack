import { useEffect, useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** How long to wait for a lazily loaded page to render the section a link points at. */
const WAIT_FOR_SECTION_MS = 5000;

/** A new page starts at the top, and a `#section` address lands on that section once it exists. */
const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();

  useLayoutEffect(() => {
    // Back and forward keep the position the browser restores.
    if (type !== 'POP' && !hash) window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const id = hash.slice(1);
    if (!id) return;
    const jump = () => {
      const target = document.getElementById(id);
      target?.scrollIntoView?.({ behavior: 'instant' });
      return Boolean(target);
    };
    if (jump()) return;
    const observer = new MutationObserver(() => {
      if (jump()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const stop = window.setTimeout(() => observer.disconnect(), WAIT_FOR_SECTION_MS);
    return () => {
      observer.disconnect();
      window.clearTimeout(stop);
    };
  }, [pathname]);

  return null;
};

export default ScrollManager;
