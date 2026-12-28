// Ao adicionar ou renomear arquivos, atualize a lista e aumente a versão
const CACHE = 'controle-v7';
const ARQUIVOS = [
  './',
  'index.html',
  'style.css',
  'nuvem.js',
  'app.js',
  'manifest.webmanifest',
  'icons/icone.svg',
  'icons/marca.svg',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(ARQUIVOS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(ks.filter((k) => k.startsWith('controle-') && k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

// Busca a versão mais nova na rede e usa a guardada quando estiver sem internet.
// A API fica de fora: os lançamentos nunca entram neste cache.
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (new URL(request.url).pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(request)
      .then((r) => {
        if (r.ok) {
          const copia = r.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copia)));
        }
        return r;
      })
      .catch(async () => (await caches.match(request, { ignoreSearch: true })) || Response.error()),
  );
});
