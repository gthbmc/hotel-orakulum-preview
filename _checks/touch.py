"""Simulate touchscreen taps on the same saved build with WebKit and Chromium."""
import browser as b
from threading import Thread
from playwright.sync_api import sync_playwright
def test(engine,device):
 with b.Server(('127.0.0.1',0),b.Handler) as server,sync_playwright() as pw:
  Thread(target=server.serve_forever,daemon=True).start()
  base='http://127.0.0.1:%s/'%server.server_port
  browser=getattr(pw,engine).launch()
  ctx=browser.new_context(**pw.devices[device])
  p=ctx.new_page()
  p.set_default_timeout(10000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.add_init_script("""window.played=[];window.Audio=class extends Audio{constructor(){super();this.addEventListener('playing',()=>played.push(this.currentSrc))}}""")
  for lang in ['sk','en']:
   p.goto(base+'?lang='+lang+'&sample=tray')
   p.tap('#sound-demo button')
   b.wait_until(p,'played.length>0')
   assert p.evaluate('played[0]').endswith('/'+lang+'/terms.train.s.mp3')
   p.locator('.sound-toggle:visible').first.tap()
   p.tap('input[name=listening][value="3"]')
   p.tap('dialog .dismiss')
   p.tap('[data-floor="11"]')
   b.wait_until(p,'played.length>=2')
   assert 'floors.11.title' in p.evaluate('played[1]')
   print(engine,device,lang,'OK',flush=True)
  assert not errors,errors[:5]
  browser.close()
  server.shutdown()
for engine,device in [('chromium','Pixel 7'),('webkit','iPhone 13')]:test(engine,device)
