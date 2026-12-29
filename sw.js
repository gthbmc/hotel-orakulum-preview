const VERSION = 'orakulum-preview-1.7.4';
const PREVIOUS = 'orakulum-preview-1.7.2';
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

// The hotel guide is available offline in the same languages as the game.
const guide = ['about/', 'about/about.css', 'about/hotel.svg', 'about/about.js', 'about/breakfast.mp3', 'about/breakfast-sk.mp3',
  ...FILES.filter(f => /^[a-z]{2}\.js$/.test(f) && f !== 'sw.js').map(f => 'about/' + f.slice(0, 2) + '/')];
FILES.push(...guide);

// Reject a mixed release while a CDN is still serving an older file.
const UPDATED_SCRIPTS = {
  "app.js": "53eec65aaeadb60a51a99eb6e406005dfcdb98b982607387e8f12f2a6e4b00f4",
  "speech.js": "1a703c496d2cbf4f0eb6bf7094db68161a65421b3fd0f671926b53cf01ccafcb",
  "speech-index.js": "dfcb5f2833f38f1cd4171bd138a34deabe3810711f0fca268096f5badd977535",
  "style.css": "b6c30a195f4279bd51a7beb967735531aaa23c546725416c113bbd1053189425",
  "bg.js": "2bdf89769598f2f077942fbae6a06af4aa6bb659ee30b35337a56b4211c4cae6",
  "cs.js": "c055977a12592db581863cb76fa49131d9641223a9bfb848a65be836dc156b54",
  "da.js": "d6b44e8247744e3568ccd4eb969de3d9607b4143772b8072131e344ef97a8fdc",
  "de.js": "13bf8047f59a33efcb1dd8dddbff0919d00405777a1cf150dea268ed541f44e2",
  "el.js": "ae8c49f42dcdf5e858b8f99c6da68acb6ddcc42d1e48d51c01660a16f0de36c8",
  "en.js": "5b08843e40da4758e55d0f29098d7ae93f30c948ffbc499e0a0f5052c25a727b",
  "es.js": "2ec927d088407595be967546df7d2da9febf6028c46ccde8e08463601db200f9",
  "et.js": "87a7fdfe604c24ec44ff0938f529ad226ad51d3a6034e8a6fd655367a47a94ce",
  "fi.js": "dae52322f34a8c73dabf2c92d622d233049b1dcf5a23225ea8a2f0e1f529d2f1",
  "fr.js": "c797f08516e0f7dd3d019d3316f089eb07eb45b7b4856d3d7324c4a863135d5c",
  "hr.js": "945b12b8459f72e1762d2aeb2f05bad0ffb0f637b81ba146834038fd59f7a803",
  "hu.js": "5fae577a060ce2ae1f3964bf80c247ef134a1b378568f8073e8aab194bb0eae8",
  "it.js": "24ea55f2dfaa22202ff6d47ae057cbc3e64772d177939c2f85a27bf6abd4ceca",
  "lt.js": "400d49d54f4feaab891a879132f0aa9c41b8b1a21d5f16708e8de4f7ae3820d5",
  "lv.js": "5f7241511eb15678bce5d8195f123c62dd78e7b1200be5080ab9b96ccfe5369c",
  "nl.js": "362c8d06208d92ad4e273fd4d43c8e724aeafb5f8aaf5dad409ab823b689e09e",
  "pl.js": "3a1bcb0f4b3070c2ce949562c55f490709e9e7d637f5481ba38b16c0ae198db9",
  "pt.js": "b70541eb2a98f662b40ee91a3bad1c3f9d81bfe32da1307494808c4197f6bc79",
  "ro.js": "939959e83604e68c2c6ffbbac799aee1e79337c59907644fa3a51bca5286817f",
  "sk.js": "6f11bd8296d06ad37b84f1ae68bf7825fd9a6daddf47ca8dd665403ddd01d8b1",
  "sl.js": "858b168fef62747fe680e17a0bca3a3b704b23b96437047cb56869d3aff08a43",
  "sv.js": "c89704856c3313ff86cb10611f1a1151e518c38261bc934af04790307424c4ad"
};
const AUDIO_UPDATES = [
  ["8e7e83f742370900b2ba", "2d486bf35083f46c277e0b56887c1119c4d967f22b8b977b9ac2678b92dc880a", 310668],
  ["e81905271dfe867b197d", "70eade178cf59cc6df7dc1b227ec9032639a50c02a9a82c17cdbae0c0d9fae67", 399904],
  ["52eef1eebbb6705f20fb", "4fb7a24cb0a16795668df87732ce702b6abfefc56cb1d18c4ca9e1d449e0ad90", 414540],
  ["4dc57d5272d137af5ff6", "f1f9664c0bfd93114ba9e3f79cd4fa93c9ec21074bcc1543e85fc1a752d86702", 327240],
  ["149ef4f1a9cef8403e5c", "f3983e66c06080f9a2e2ed6aadbef585e793b59f52e495ee9158d42781621344", 380364],
  ["51799a917d212bfd7101", "3bf66eacf9f14b655ea69b55fa4f9469422e0fe3ce3cf5b46d9cef97ff1497b8", 371060],
  ["ff7f97106f48ac8f0708", "9a31d4ee3e81b2ac94bdcf534005c7880a8cab27d8a63a621885434543f3faf1", 344816],
  ["abde847b224d43def1f2", "483655103659192562138c101eab51d012cb7c5487b817908254501372b8f70a", 424688],
  ["bdec7f7f528b9f6dd19d", "009a31f6043d7d04c58487757f3f5cc54b20a0c392ba214bcc15ade014ef9fa4", 342556],
  ["20b64f0ef036ed084ee2", "d94504e7f7b7a70bf70a81da8171e93783a3f3048c32356e8ec4badd88696c10", 322012],
  ["610c80c9df6fb714b863", "4167ee748233d4eb4a1e57f8613d7cb6998db3d359955adcc8e17294eebfd18f", 380764],
  ["48dbf8333afaccc21973", "ea9c240f62bfb8b3cf184085b88473005a77e76dfa7e6eacd79ddffd4b2736c1", 376776],
  ["c6e7d993b57fae760627", "67c9da2633a0e156508febdc1cad8318e50a73c6de32d64a3e55f74984fbe906", 343220],
  ["459aa6d295541a1a0bd5", "e58e1af9e8efece2547de2143c2d76562698e1391e8348d8e4bcb4bf9c940b20", 358876],
  ["67b119c0033833ca49d1", "fac4f8c739aa7a81006eea65c3f3b8dadc68f22ef878689a82b3b24313365dee", 402208],
  ["02d3a622e1fd2591a744", "c8979558df1325f5dde298908164fbee0ba62bda2ce7b5ef17d586f1f5f84aec", 409948]
];

async function digest(data) {
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2,'0')).join('');
}

async function refreshNarration(signal) {
  const key = 'hotel-speech:' + new URL(self.registration.scope).pathname;
  if (!await caches.has(key)) return;
  const audio = await caches.open(key);
  const url = hash => new URL('speech/' + hash.slice(0,20) + '.bin', self.registration.scope).href;
  const stored = new Set((await audio.keys()).map(req => req.url));
  // Download only successors of packs this player already has. Keep the older
  // packs available to running tabs and a possible rollback.
  const queue = AUDIO_UPDATES.filter(([old]) => stored.has(url(old)));
  async function worker() {
    while (queue.length) {
      const [old, hash, size] = queue.shift();
      const next = url(hash);
      const valid = async data => data.byteLength === size && await digest(data) === hash;
      const hit = await audio.match(next);
      if (hit && await valid(await hit.arrayBuffer())) continue;
      const response = await fetch(next, { cache: 'no-store', signal });
      if (!response.ok) throw Error('Narration download failed');
      const data = await response.arrayBuffer();
      if (!await valid(data)) throw Error('Incomplete narration');
      if (await audio.match(url(old))) await audio.put(next, new Response(data));
    }
  }
  await Promise.all([worker(), worker()]);
}

async function installRelease() {
  const cache = await caches.open(VERSION);
  await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await Promise.all(Object.entries(UPDATED_SCRIPTS).map(async ([file, sha]) => {
    const response = await cache.match(file);
    if (!response || await digest(await response.arrayBuffer()) !== sha) throw Error('Stale ' + file);
  }));
  await refreshNarration();
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const created = !await caches.has(VERSION);
  try {
    await installRelease();
  } catch (error) {
    // WebKit can miss entries when addAll retries into a partial cache.
    // Only discard the shell created by this installation attempt.
    if (created) await caches.delete(VERSION);
    throw error;
  }
})()));

// The old page can finish another download *after* installation and discard
// packs it doesn't recognise. In that case keep a complete working release
// until a navigation with connectivity can finish the switch.
let selected;
async function activateRelease() {
  if (await caches.has(PREVIOUS)) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      await refreshNarration(controller.signal);
    } catch {
      return PREVIOUS;
    } finally {
      clearTimeout(timeout);
    }
  }
  await caches.keys().then(keys => Promise.all(keys.filter(k =>
    k !== VERSION && k.startsWith('orakulum-preview-')
  ).map(k => caches.delete(k))));
  return VERSION;
}

self.addEventListener('activate', e => {
  selected = activateRelease();
  e.waitUntil(selected.then(() => self.clients.claim()));
});

async function releaseFor(navigate) {
  selected ??= caches.has(PREVIOUS).then(kept => kept ? PREVIOUS : VERSION);
  const current = selected;
  if (navigate && await current === PREVIOUS && selected === current) selected = activateRelease();
  return selected;
}

self.addEventListener('message', e => {
  if (e.data !== 'skip') return;
  // A second tab may still show the update button after the first activated us.
  // Refresh only the window that explicitly asked, never an in-progress round elsewhere.
  if (self.serviceWorker?.state === 'activated' && e.source?.type === 'window') {
    const target = new URL(e.source.url);
    if (!target.href.startsWith(self.registration.scope)) return;
    target.searchParams.delete('lang');
    target.searchParams.delete('awards');
    e.waitUntil(e.source.navigate(target.href));
  } else {
    e.waitUntil(self.skipWaiting());
  }
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // A shared page has its own localized content and must never return the game shell.
  if (url.href.startsWith(new URL('share/', self.registration.scope).href)) return;
  if (url.href.startsWith(new URL('speech/', self.registration.scope).href)) return;
  const about = new URL('about/', self.registration.scope);
  const isGuide = url.href.startsWith(about.href) || url.pathname === about.pathname.slice(0, -1);
  const want = e.request.mode === 'navigate' && !isGuide ? './' : e.request;
  e.respondWith(releaseFor(e.request.mode === 'navigate').then(v => caches.open(v)).then(c => c.match(want, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
