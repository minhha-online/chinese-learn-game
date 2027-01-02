// The way back from the offline worker (docs/mobile/updates.md): publish this file as sw.js. It takes over at once,
// removes only this game's offline caches and then itself. Saves and accounts are in other storage and are not touched.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('clg-u11-')) await caches.delete(name);
  await self.registration.unregister();
})()));
