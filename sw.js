// Service Worker: hält die App offline verfügbar.
// Nach Änderungen die Versionsnummer hier UND in index.html (?v=…) erhöhen, damit Handys die neue Version laden.
const VERSION = 'v7';
const DATEIEN = ['./', 'index.html', 'style.css', 'app.js', 'content.json', 'manifest.json',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Erst aus dem Netz laden (damit neue Inhalte sofort ankommen), sonst aus dem Speicher.
// 'no-cache': beim Server nachfragen, statt bis zu 10 Minuten alte Dateien aus dem Browser-Cache zu nehmen.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
    if (url.pathname.endsWith('.mp4')) return;   // Videos direkt aus dem Netz laden
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(antwort => {
        if (antwort.ok) {   // Fehlerseiten (404) nicht speichern
          const kopie = antwort.clone();
          caches.open(VERSION).then(c => c.put(e.request, kopie));
        }
        return antwort;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
