const CACHE_NAME = 'gugudan-pet-v44';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=44',
  './data.js',
  './audio.js',
  './english.js',
  './drawing.js',
  './clock.js',
  './piano.js',
  './korean.js',
  './vertical.js',
  './salon.js',
  './app.js?v=44',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/hachiware.svg',
  './icons/icon-192.png',
  './icons/icon-512.png'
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
  if (event.request.headers.has('range') || url.pathname.endsWith('.mp3')) return;

  let req = event.request;
  if (event.request.mode === 'navigate') {
    try {
      req = new Request(event.request, { cache: 'no-cache' });
    } catch {
      req = event.request;
    }
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() =>
        caches.match(event.request).then((c) => {
          if (c) return c;
          return event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error();
        })
      )
  );
});
