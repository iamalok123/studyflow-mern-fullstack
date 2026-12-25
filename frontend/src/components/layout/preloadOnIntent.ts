import { preloadRoute } from '../../lib/routes';

let timer: ReturnType<typeof setTimeout> | undefined;

/** Spread onto a link. The short delay stops a pointer crossing a grid of cards from requesting every one. */
export const preloadOnIntent = (path: string) => ({
  onMouseEnter: () => {
    clearTimeout(timer);
    timer = setTimeout(() => preloadRoute(path), 80);
  },
  onMouseLeave: () => clearTimeout(timer),
  onFocus: () => preloadRoute(path),
});
