import { BASE_URL } from '../utils/apiPaths';

const REPEAT_AFTER_MS = 4 * 60_000;
let lastWarm = 0;

/**
 * Opens the connection to the API and wakes the server (and its database connection) in the
 * background, so the first real request, such as signing in, does not pay for a cold start.
 */
export const warmApi = (base: string = BASE_URL): void => {
  if (!base || Date.now() - lastWarm < REPEAT_AFTER_MS) return;
  lastWarm = Date.now();
  try {
    const origin = new URL(base, window.location.href).origin;
    if (origin !== window.location.origin && !document.querySelector(`link[rel="preconnect"][href="${origin}"]`)) {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = origin;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    }
    fetch(`${base}/api/health`, { credentials: 'omit', keepalive: true }).catch(() => {});
  } catch {
    // Warming up is only an optimisation.
  }
};
