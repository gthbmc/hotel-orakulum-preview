// Run once on a release copy with the public HTTPS address, including any
// subpath. No network calls. Social apps read absolute URLs before JS runs.
// Example: node tools/prepare-domain.mjs https://hotel.example/
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const site = new URL(process.argv[2]);
if (site.protocol !== 'https:' || site.search || site.hash || site.username || site.password ||
    !/^\/[A-Za-z0-9._~/-]*$/.test(site.pathname)) {
  throw Error('Expected the HTTPS address of the game without a query string or fragment');
}
if (!site.pathname.endsWith('/')) site.pathname += '/';
const base = site.href;
const read = file => readFileSync(join(root, file), 'utf8');
const pages = new Map();
const home = read('index.html');
const previous = home.match(/<meta property="og:url" content="([^"]+\/)">/)[1];
pages.set('index.html', home.replaceAll(previous, base));
pages.set('README.md', read('README.md').replaceAll(previous, base));

const folders = path => readdirSync(join(root, path), {withFileTypes:true})
  .filter(entry => entry.isDirectory()).map(entry => entry.name);
const languages = folders('share').filter(name => /^[a-z]{2}$/.test(name));
const languageFiles = [...home.matchAll(/<script defer src="([a-z]{2})\.js"/g)].map(m => m[1]);
if (!languages.length || languages.sort().join() !== languageFiles.sort().join()) {
  throw Error('Missing language or share page');
}

for (const lang of languages) {
  const parent = 'share/' + lang + '/';
  // Keep old incoming links working and use their existing localized JPEGs.
  for (const slug of folders(parent)) {
    const path = parent + slug + '/';
    const html = read(path + 'index.html').replaceAll(previous, base);
    if (!existsSync(join(root, path, 'cover.jpg')) ||
        !html.includes('property="og:url" content="' + base + path + '"') ||
        !html.includes('property="og:image" content="' + base + path + 'cover.jpg"')) {
      throw Error('Check metadata and artwork for ' + path);
    }
    pages.set(path + 'index.html', html);
  }
  const game = pages.get(parent + 'game/index.html');
  const short = game.replaceAll('"' + base + parent + 'game/"', '"' + base + parent + '"')
    .replace('src="cover.jpg"', 'src="game/cover.jpg"')
    .replaceAll('href="../', 'href="');
  for (const part of ['<html lang="' + lang + '"', 'href="../../?lang=' + lang + '"',
      'href="../landing.css"', 'href="../../icons/icon-192.png"', 'src="game/cover.jpg"',
      'property="og:url" content="' + base + parent + '"', 'rel="canonical" href="' + base + parent + '"']) {
    if (!short.includes(part)) throw Error('Check ' + parent + ' for ' + part);
  }
  pages.set(parent + 'index.html', short);
}
for (const [file, text] of pages) {
  if (!existsSync(join(root, file)) || text !== read(file)) writeFileSync(join(root, file), text);
}
console.log(languages.length + ' languages prepared for ' + base);
