const VERSION = 'orakulum-preview-1.6.1';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'catalogue.js', 'sk.js', 'en.js', 'cs.js',
  'speech.css', 'speech-i18n.js', 'speech-index.js', 'speech.js',
  'awards.css', 'awards-i18n.js', 'awards-art.js', 'awards.js',
  'de.js', 'pl.js', 'fr.js', 'es.js', 'hu.js', 'it.js', 'el.js',
  'bg.js', 'da.js', 'et.js', 'fi.js', 'hr.js', 'lt.js',
  'lv.js', 'nl.js', 'pt.js', 'ro.js', 'sl.js', 'sv.js',
  'manifest.webmanifest', 'manifest-en.webmanifest', 'manifest-cs.webmanifest',
  'manifest-de.webmanifest', 'manifest-pl.webmanifest', 'manifest-fr.webmanifest',
  'manifest-es.webmanifest', 'manifest-hu.webmanifest', 'manifest-it.webmanifest',
  'manifest-el.webmanifest',
  'manifest-bg.webmanifest', 'manifest-da.webmanifest', 'manifest-et.webmanifest',
  'manifest-fi.webmanifest', 'manifest-hr.webmanifest',
  'manifest-lt.webmanifest', 'manifest-lv.webmanifest',
  'manifest-nl.webmanifest', 'manifest-pt.webmanifest', 'manifest-ro.webmanifest',
  'manifest-sl.webmanifest', 'manifest-sv.webmanifest',
  'fonts/jost-latin-wght-normal.woff2', 'fonts/jost-latin-ext-wght-normal.woff2',
  'fonts/limelight-latin-400-normal.woff2', 'fonts/limelight-latin-ext-400-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k =>
    k !== VERSION && k.startsWith('orakulum-preview-')
  ).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // A shared page has its own localized content and must never return the game shell.
  if (url.href.startsWith(new URL('share/', self.registration.scope).href)) return;
  if (url.href.startsWith(new URL('speech/', self.registration.scope).href)) return;
  const want = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(VERSION).then(c => c.match(want, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
