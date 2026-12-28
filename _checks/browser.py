"""Run from a disposable checkout with Python 3.11+ and Playwright Chromium."""
import os, json, hashlib, re
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

if not __debug__:
    raise RuntimeError("Run without -O")
os.chdir(Path(__file__).resolve().parents[1])

class Handler(SimpleHTTPRequestHandler):
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def log_message(self, *args):
        pass

class Server(ThreadingHTTPServer):
    request_queue_size = 100

def wait_until(page, expression):
    for _ in range(150):
        if page.evaluate(expression):
            return
        page.wait_for_timeout(100)
    raise AssertionError(expression)

def run(test):
    with Server(('127.0.0.1', 0), Handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/'
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True)
        errors = []
        ctx.on("request", lambda req: errors.append(req.url) if req.url.startswith('http') and not req.url.startswith(base) else None)
        ctx.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
        ctx.route(re.compile(r'^https?://(?!127\.0\.0\.1:'+str(server.server_port)+r'/)'),lambda r: r.abort())
        p = ctx.new_page()
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(7000)
        try:
            p.goto(base+'manifest.webmanifest')
            old='orakulum-preview-0.0.1'
            p.evaluate("async key=>{await caches.open(key); await caches.open('other-app')}",old)
            test(p, base)
            wait_until(p,'!!navigator.serviceWorker.controller')
            keys=p.evaluate('caches.keys()')
            assert old not in keys and 'other-app' in keys,keys
            ctx.set_offline(True)
            p.reload()
            p.wait_for_selector(READY)
            assert not errors, errors[:8]
            print('Offline reload, no unexpected HTTP traffic or page errors: OK')
        finally:
            browser.close()
            server.shutdown()

READY = '#go'
LANGS = 'sk en cs de pl fr es hu it el bg da et fi hr lt lv nl pt ro sl sv'.split()

def test(p, base):
    p.add_init_script("window.Audio=class extends Audio{constructor(...a){super(...a);this.addEventListener('playing',()=>window.didPlay=true)}}")
    p.goto(base+'?lang=en')
    tracks = p.evaluate('window.hotelSpeechTracks')
    assert set(tracks)=={'sk','en'}
    assert tracks['en']['clips'].keys() <= tracks['sk']['clips'].keys()
    for lang,index in tracks.items():
        for num, (digest, size) in enumerate(index['packs']):
            data = Path('speech', digest[:20]+'.bin').read_bytes()
            assert len(data)==size and hashlib.sha256(data).hexdigest()==digest, num
        for key, (i, start, size) in index['clips'].items():
            assert 0<=i<len(index['packs']) and start>=0 and size>0 and start+size<=index['packs'][i][1],key
        print(len(index['packs']), 'packs,',len(index['clips']),'clips')
    assert set(p.evaluate('Object.keys(HOTEL.languages)'))==set(LANGS)
    for code in LANGS:
        p.goto(base+'?lang='+code)
        assert p.evaluate('lang=>hotelSpeechIndex===hotelSpeechTracks[lang]', 'sk' if code=='sk' else 'en'),code
        assert p.locator('html').get_attribute('lang')==code,code
        assert p.locator('.floor').count()==11 and p.locator('#list [data-term]').count()==149,code
        assert p.evaluate("""lang=>{
          const pack=HOTEL.languages[lang], ids=HOTEL.floors.flatMap(f=>f.ids);
          const ok=x=>typeof x==='string' && x.trim().length;
          return new Set(ids).size===149 && ids.every(id=>
            ['s','c','d'].every(k=>ok(pack.terms[id]?.[k])) &&
            [...HOTEL.terms[id].x,...HOTEL.terms[id].n].every(x=>ids.includes(x))) &&
            Object.keys(HOTEL.languages.sk.ui).every(k=>Object.hasOwn(pack.ui,k)) &&
            HOTEL.floors.every(f=>ok(pack.floors[f.n].title)) &&
            HOTEL.duels.every(d=>pack.duels[d.id].q.length===d.answers.length) &&
            pack.meeting.length===HOTEL.meeting.length
        }""",code),code
        share=Path('share',code,'index.html').read_text()
        assert f'lang="{code}"' in share and f'?lang={code}' in share and f'/share/{code}/' in share,code
        for key in ['title','description','image','url']:
            assert re.search(fr'property="og:{key}" content="[^"]+"',share), (code,key)
        assert json.loads(Path('manifest'+('' if code=='sk' else '-'+code)+'.webmanifest').read_text())['lang']==code
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),code
        # Exercise navigation handlers without waiting for CSS animations on 242 dialogs.
        assert p.evaluate("""async ()=>{
          for (const f of HOTEL.floors) {
            document.querySelector('[data-floor="'+f.n+'"]').click();
            const v=document.querySelector('#view');
            if(v.hidden || !v.querySelector('[data-start="'+f.n+'"]') ||
               v.querySelectorAll('[data-term]').length!==f.ids.length ||
               v.innerText.includes('undefined') || v.scrollWidth>v.clientWidth+1) return false;
            await new Promise(resolve=>{window.addEventListener("popstate",resolve,{once:true});v.querySelector("[data-home]").click()});
          }
          return true
        }"""),code
        print(code,'11 floors OK',flush=True)
    p.goto(base+'?lang=en')
    p.locator('.sound-toggle:visible').first.click()
    p.check('input[name=listening][value="1"]')
    p.click('dialog .dismiss')
    p.click('[data-floor="1"]')
    voice = p.locator('[data-speak="floors.1.title"]')
    await_play = "window.didPlay===true"
    voice.click()
    wait_until(p,await_play)
    voice.click()
    p.wait_for_selector('.speaking', state='hidden')
    p.click('[data-start="1"]')
    for _ in range(40):
        if p.locator('[data-opt]').count():
            break
        p.locator('[data-k="open"],[data-k="next"]').first.click()
    assert p.locator('[data-opt]').count()==4
    p.locator('[data-opt]').first.click()
    p.wait_for_selector('[data-opt].ok')
    assert p.locator('[data-opt]:disabled').count()==4
    progress=p.evaluate("localStorage.getItem('orakulum-v1')")
    assert progress and json.loads(progress)['P']
    p.reload()
    assert p.evaluate("localStorage.getItem('orakulum-v1')")==progress
    p.locator('#home [data-language]').first.select_option('sk')
    assert p.locator('html').get_attribute('lang')=='sk'
    p.click('[data-go="duels"]')
    p.click('[data-duel="0"]')
    points=0
    for side in [0,1,1,0]:
        p.click(f'[data-side="{side}"]')
        points+=p.locator(f'[data-side="{side}"].ok').count()
        p.click('[data-k="dn"]')
    assert p.inner_text('#view .big')==f'{points} / 4'
    p.click('#view [data-home]')
    p.wait_for_selector('#go')
    p.set_viewport_size(dict(width=1280,height=800))
    assert p.locator('#go').is_visible()

if __name__=='__main__':
    run(test)
