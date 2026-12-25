// Build once for both hosts in a fresh directory. No secrets or network required.
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const [out, sha, host = 'hotel-orakulum.eu'] = process.argv.slice(2);
assert(out && /^[a-f0-9]{40}$/.test(sha), 'Use node tools/build-site.mjs OUT MAIN_COMMIT [HOST]');
assert(['hotel-orakulum.eu', 'hotel-orakulum.example'].includes(host), 'Unexpected public host');
assert(!existsSync(join(root, 'CNAME')), 'Keep the original Pages domain unchanged');
const base = 'https://' + host + '/';
const site = resolve(out);
mkdirSync(site); // Never overwrite an existing checkout.
const read = file => readFileSync(join(site, file), 'utf8');
const put = (file, value) => writeFileSync(join(site, file), value);
function copy(file) {
  const src = join(root, file);
  assert(!lstatSync(src).isSymbolicLink(), 'Unexpected symlink: ' + file);
  cpSync(src, join(site, file), {recursive:true, filter: path => {
    assert(!lstatSync(path).isSymbolicLink(), 'Unexpected symlink: ' + path);
    return true;
  }});
}
const run = (binary, args) => execFileSync(binary, args, {stdio:'inherit'});
for (const name of readdirSync(root)) {
  if (/^(?:[\w-]+\.(?:js|css|webmanifest)|index\.html|fonts|share|icons|LICENSE|README\.md)$/.test(name)) copy(name);
}
copy('tools/prepare-domain.mjs');
run(process.execPath, [join(site, 'tools/prepare-domain.mjs'), base]);
rmSync(join(site, 'tools'), {recursive:true});
rmSync(join(site, 'README.md'));

function edit(file, pattern, replacement) {
  const source = read(file);
  assert(pattern.test(source), 'Unexpected format in ' + file + ': ' + pattern);
  put(file, source.replace(pattern, replacement));
}
// The shipped app has no preview host, simulated awards, or demo switch.
edit('awards.js', /  const brand = [\s\S]+?(?=  const stages = )/,
  "  const brand = '" + host + "';\n  const shareRoot = new URL('" + base + "share/');\n");
edit('awards.js', /demo = preview && mode === 'demo'/, 'demo = false');
edit('app.js', /\['keys', 'game', 'demo'\]/, "['keys', 'game']");
edit('sw.js', /^const VERSION = '[^']+';/, "const VERSION = 'orakulum-release-" + sha + "';");
edit('sw.js', /k\.startsWith\('orakulum-preview-'\)/,
  String.raw`/^(?:orakulum-release-[a-f0-9]{40}|orakulum-\d+(?:\.\d+){1,3})$/.test(k)`);
put('version.json', JSON.stringify({commit:sha, domain:host}) + '\n');

const home = read('index.html');
const languages = [...home.matchAll(/<script defer src="([a-z]{2})\.js"/g)].map(m=>m[1]);
assert(languages.length >= 22 && languages.length === new Set(languages).size);
assert(read('app.js').includes("storageKey = 'orakulum-v1'"));
assert(read('awards.js').includes("const shareRoot = new URL('" + base + "share/')"));
assert(!read('awards.js').includes('github.io'));
assert(home.includes('property="og:url" content="' + base + '"'));
const assets = read('sw.js').match(/const FILES = \[([\s\S]*?)\];/)[1];
for (const [,file] of assets.matchAll(/'([^']+)'/g)) assert(existsSync(join(site,file)), file);
for (const file of readdirSync(site).filter(f => f.endsWith('.js'))) {
  run(process.execPath,['--check', join(site,file)]);
  if (file !== 'sw.js') assert(assets.includes("'" + file + "'"), 'Not cached: ' + file);
}
for (const lang of languages) {
  const manifest = JSON.parse(read('manifest' + (lang === 'sk' ? '' : '-' + lang) + '.webmanifest'));
  assert.equal(manifest.id, './');
  assert.equal(manifest.scope, './');
  assert.equal(new URL(manifest.start_url, base).origin, 'https://' + host);
  const page = read('share/' + lang + '/index.html');
  assert(page.includes('property="og:image" content="' + base + 'share/' + lang + '/game/cover.jpg"'));
  assert(page.includes('href="../../?lang=' + lang + '"'));
}
run('python3', [join(root, 'tools/render-covers.py'), site, host]);
console.log('Prepared ' + sha + ' for both sites with links to ' + base);
