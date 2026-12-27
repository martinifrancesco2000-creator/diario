// Conserva l'app sul telefono per usarla senza internet. Cambiare VERSIONE a ogni pubblicazione.
const VERSIONE = 'diario-1.0';
const FILE = ['./', 'index.html', 'stile.css', 'alimenti.js', 'calcoli.js', 'app.js', 'manifest.webmanifest',
  'icone/icona-180.png', 'icone/icona-192.png', 'icone/icona-512.png', 'lib/barcode.js', 'lib/zxing_reader.wasm'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('diario-') && k !== VERSIONE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(VERSIONE).then(c => c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
