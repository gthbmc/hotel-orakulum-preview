"""Rebuild localized JPEGs from the game's canvas artwork without network access."""
import argparse
import base64
import os
import re
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ORIGIN = "https://render.invalid/"
SLUGS = ("bronze", "silver", "gold", "platinum", "master", "course", "game")
RENDER = """async ([lang, i, brand]) => {
  document.documentElement.lang = lang;
  const c = document.createElement('canvas'), ui = HOTEL.awards[lang];
  const game = i === 6, stage = Math.min(i, 4);
  const ctx = c.getContext('2d', {alpha:false}), printed = [];
  const paint = ctx.fillText.bind(ctx);
  ctx.fillText = (...args) => { printed.push(args[0]); paint(...args); };
  await HotelArt.draw(c, {
    lang, ui, brand, cover:true, kind:game ? 'game' : 'cert',
    stage:stage+1, title:game ? 'Hotel Orákulum' : ui.t[i],
    key:i === 5 ? ui.all : ui.k[stage],
    color:['#ca8959','#9cabb8','#d59f2a','#b0cdd1','#f0c66c'][stage],
    character:renderAttendant('key', game ? 'ok' : undefined)
  });
  if (c.width !== 1200 || c.height !== 630 || !printed.includes(brand))
    throw Error('Invalid artwork for ' + lang + '/' + i);
  return c.toDataURL('image/jpeg', 0.92).split(',')[1];
}"""


def render(root, domain):
    errors = []

    def fixture(route):
        url = route.request.url
        path = (root / (urlsplit(url).path.lstrip('/') or 'index.html')).resolve()
        if not url.startswith(ORIGIN) or not path.is_relative_to(root) or not path.is_file():
            errors.append(f'Unexpected resource {url}')
            return route.abort()
        if path == root / 'awards.js':
            # Capture the same vector character function used by the game.
            return route.fulfill(content_type='application/javascript',
                                 body='window.HotelAwards = ({elemir}) => { window.renderAttendant = elemir; };')
        return route.fulfill(path=path)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        page = browser.new_page(service_workers='block', locale='sk-SK')
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*', fixture)
        page.goto(ORIGIN + '?lang=sk')
        langs = page.evaluate("""async () => {
          for (const family of ['Jost', 'Limelight']) {
            const faces = [...document.fonts].filter(f => f.family === family);
            if (faces.length < 2) throw Error('Missing local fonts: ' + family);
            await Promise.all(faces.map(f => f.load()));
          }
          return Object.keys(HOTEL.languages);
        }""")
        if errors or not langs or set(langs) != {p.name for p in (root/'share').glob('??') if p.is_dir()}:
            raise RuntimeError(errors or 'Language folders do not match the game')
        for lang in langs:
            for i, slug in enumerate(SLUGS):
                target = root / 'share' / lang / slug / 'cover.jpg'
                if not target.resolve().is_relative_to(root) or not target.with_name('index.html').is_file():
                    raise RuntimeError(f'Invalid cover destination {target}')
                image = base64.b64decode(page.evaluate(RENDER, [lang, i, domain]), validate=True)
                if errors or not image.startswith(b'\xff\xd8') or not image.endswith(b'\xff\xd9'):
                    raise RuntimeError(errors or f'Invalid JPEG for {lang}/{slug}')
                target.write_bytes(image)
        browser.close()
        print(f'Rendered {len(langs) * len(SLUGS)} covers for {domain}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('site', type=Path)
    parser.add_argument('domain')
    args = parser.parse_args()
    if not re.fullmatch(r'(?:[a-z0-9][a-z0-9-]{0,62}\.)+[a-z]{2,63}', args.domain):
        parser.error('Expected a hostname, e.g. hotel.example')
    render(args.site.resolve(strict=True), args.domain)
