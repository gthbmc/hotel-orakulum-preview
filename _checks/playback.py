"""Play actual media, emulate missing files and verify recovery without changing saves."""
import browser as b
from pathlib import Path
import os,json
from threading import Thread
from playwright.sync_api import sync_playwright
class Handler(b.Handler):
    def do_GET(self):
        if self.path.split('?')[0] in faults:
            self.send_error(404)
            return
        return super().do_GET()
faults=set()
def run():
 with b.Server(('127.0.0.1',0),Handler) as server,sync_playwright() as pw:
  Thread(target=server.serve_forever,daemon=True).start()
  base='http://127.0.0.1:%s/'%server.server_port
  browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
  ctx=browser.new_context(viewport={'width':360,'height':780},has_touch=True)
  p=ctx.new_page()
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(12000)
  p.add_init_script("""window.played=[];window.Audio=class extends Audio{constructor(){super();window.testAudio=this;this.addEventListener('playing',()=>played.push(this.currentSrc))}}""")
  for lang in ['sk','en']:
   p.goto(base+'?lang='+lang+'&sample=tray')
   b.wait_until(p,'!!navigator.serviceWorker.controller')
   index=p.evaluate('hotelSpeechIndex')
   def panel():
    p.locator('.sound-toggle:visible').first.click()
   def close():
    p.click('dialog .dismiss')
   panel()
   p.check('input[name=listening][value="1"]')
   close()
   # Decode the entire track in the same browser as the player.
   cnt=p.evaluate("""async ()=>{
    const c=new OfflineAudioContext(1,1,24000),t=hotelSpeechIndex;
    const groups=t.packs.map(()=>[]);
    for (const [k,[i,o,n]] of Object.entries(t.clips))groups[i].push([k,o,n]);
    let num=0;
    for(const [i,[sha,length]] of t.packs.entries()){
      const a=await (await fetch('speech/'+sha.slice(0,20)+'.bin')).arrayBuffer();
      if(a.byteLength!==length)throw Error(sha);
      await Promise.all(groups[i].map(async ([k,o,n])=>{
       const d=await c.decodeAudioData(a.slice(o,o+n));
       if(d.duration<0.2 || !d.getChannelData(0).some(x=>Math.abs(x)>0.01))throw Error(k);
       num++;
      }));
    }
    return num;
   }""")
   assert cnt==len(index['clips'])
   print(lang,'decoded',cnt,flush=True)
   def pack(k):return '/speech/'+index['packs'][index['clips'][k][0]][0][:20]+'.bin'
   def play(k):
    p.evaluate("""k=>{played.length=0;const b=document.querySelector('#sound-demo button');b.dataset.speak=k;b.click()}""",k)
    b.wait_until(p,'played.length>0 || !!document.querySelector(".sound-error").textContent')
    assert p.evaluate('played.length===1'),(lang,k,p.inner_text('.sound-error'))
    assert p.evaluate('!testAudio.paused')
    src=p.evaluate('played[0]')
    p.click('#sound-demo button')
    return src
   for k in ['terms.train.s']+['floors.%s.intro'%n for n in range(1,12)]+['meeting.6.claim','duels.mcp-a2a.rule']:
    assert play(k).endswith('/'+lang+'/'+k+'.mp3'),k
   for k in ['terms.train.d','floors.11.title','meeting.6.explanation','duels.mcp-a2a.q.0']:
    faults.add('/speech/direct/'+lang+'/'+k+'.mp3')
    assert play(k).startswith('blob:')
    faults.clear()
   print(lang,'14 direct, 4 fallback OK',flush=True)
   k='floors.11.title'
   p.evaluate("""async url=>{const c=await caches.open('hotel-speech:/');const a=await (await c.match(url)).arrayBuffer();await c.put(url,new Response(new ArrayBuffer(a.byteLength)))}""",pack(k))
   assert play(k).startswith('blob:')
   assert p.evaluate("""async url=>new Uint8Array(await (await (await caches.open('hotel-speech:/')).match(url)).arrayBuffer()).some(Boolean)""",pack(k))
   p.evaluate("""()=>{const b=document.querySelector('#sound-demo button');for(let i=0;i<40;i++)b.click()}""")
   assert p.evaluate('testAudio.paused && !document.querySelector(".speaking")')
   panel()
   p.click('.download')
   b.wait_until(p,'document.querySelector("progress").value>0')
   p.click('.download')
   b.wait_until(p,'!document.querySelector(".remove").disabled')
   p.click('.download')
   b.wait_until(p,'document.querySelector("progress").value===1 && !document.querySelector(".remove").disabled')
   close()
   ctx.set_offline(True)
   p.reload()
   for k in ['terms.train.s','floors.2.title','meeting.6.claim','duels.mcp-a2a.rule']:assert play(k).startswith('blob:')
   ctx.set_offline(False)
   print(lang,'corrupt cache, rapid stop, resume, offline OK',flush=True)
  panel()
  p.click('.remove')
  b.wait_until(p,'document.querySelector("progress").value===0 && !document.querySelector(".download").disabled')
  p.select_option('.track select','sk')
  b.wait_until(p,'document.querySelector("progress").value===1 && !document.querySelector(".remove").disabled')
  assert not errors,errors[:5]
  print('Separate track removal OK')
  browser.close()
  server.shutdown()
if __name__=='__main__':run()
