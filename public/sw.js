// Service worker pokladny. Schválně se nemění a sám nic nestahuje:
// vydává soubory z verze, kterou stránka označila za aktivní (src/stav/offline.ts).
// Nová verze se tak nemůže spustit uprostřed akce, ani když se pokladna zavře a znovu otevře.
const UKAZATEL = 'bar-pokladna-aktivni';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

async function vydej(request) {
  const url = new URL(request.url);
  const zaznam = await (await caches.open(UKAZATEL)).match('aktivni');
  if (zaznam) {
    const verze = await caches.open(await zaznam.text());
    const klic = request.mode === 'navigate' ? new URL('index.html', self.registration.scope).href : url.origin + url.pathname;
    const soubor = await verze.match(klic);
    if (soubor) return soubor;
  }
  return fetch(request);
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/verze.json')) return;
  // Stahování nové verze (offline.ts) musí jít na web, ne do staré cache.
  if (e.request.cache === 'reload' && e.request.mode !== 'navigate') return;
  e.respondWith(vydej(e.request));
});
