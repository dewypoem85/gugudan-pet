const CACHE_NAME = 'gugudan-pet-v45';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=45',
  './data.js',
  './audio.js',
  './english.js',
  './drawing.js',
  './clock.js',
  './piano.js',
  './korean.js',
  './vertical.js',
  './salon.js',
  './app.js?v=45',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/hachiware.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/pet-1.svg',
  './icons/pet-3.svg',
  './icons/pet-4.svg',
  './icons/pet-5.svg',
  './icons/pet-6.svg',
  './icons/pet-7.svg',
  './icons/pet-8.svg',
  './icons/pet-9.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  let url;
  try {
    url = new URL(event.request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;
  // Keep Range/streaming audio bypassed for iOS/Android compatibility
  if (event.request.headers.has('range') || url.pathname.endsWith('.mp3')) return;

  // Cache-First (local storage first) to minimize server/Cloudflare requests
  event.respondWith(
    caches.match(event.request, { ignoreSearch: false }).then((cached) => {
      if (cached) return cached;

      if (event.request.mode === 'navigate') {
        return caches.match('./index.html').then((cachedIndex) => {
          if (cachedIndex) return cachedIndex;
          return fetch(event.request).then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', clone));
            }
            return res;
          });
        });
      }

      return fetch(event.request).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      });
    })
  );
});
