// Tako · service worker. Guarda el cascarón (esta página, el manifest y los íconos) para que
// abra aunque no haya internet. El PROGRAMA viene de Google (otro origen) y se guarda solo en el
// navegador; aquí no se toca, y las llamadas al servidor (POST) pasan directo.
const V = 'tako-1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(V).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;              // las llamadas al servidor son POST: pasan directo
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;    // el programa viene de otro origen (Google): no se toca
  // cascarón: primero la red (para ver cambios al instante); si no hay, lo guardado
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok && res.type === 'basic') {
          const c = res.clone();
          caches.open(V).then((ca) => ca.put(r, c));
        }
        return res;
      })
      .catch(() => caches.match(r).then((h) => h || caches.match('index.html'))),
  );
});
