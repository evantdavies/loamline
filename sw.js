/* Loamline moved to https://loamline.bike. This worker replaces the game's: it deletes the old
   game's caches, unregisters, and reloads open tabs so they reach the moving page. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('loamline-')) await caches.delete(key);
    await self.registration.unregister();
    const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const tab of tabs) {
      try { await tab.navigate(tab.url); } catch (e) { /* not ours to reload */ }
    }
  })());
});
