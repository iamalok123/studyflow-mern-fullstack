// Minimal service worker so browsers recognize StudyFlow as an installable PWA.
// All requests pass through directly to the network so app behavior stays unchanged.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', () => {
  // Pass through to default browser network handling.
});
