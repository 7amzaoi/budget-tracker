// Minimal service worker.
//
// Chrome will not fire `beforeinstallprompt` (and so will not offer to install
// the app) unless a service worker with a fetch handler is registered. That is
// the only reason this file exists.
//
// Deliberately no caching: this is live financial data, and serving a stale
// balance from cache would be worse than showing nothing.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
