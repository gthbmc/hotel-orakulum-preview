"""Read-only spot checks of deployed preview delivery and audit every indexed pack."""
import hashlib,json,time,urllib.request,concurrent.futures as cf
from pathlib import Path
root=Path(__file__).resolve().parents[1]
url='https://gthbmc.github.io/hotel-orakulum-preview/'
def check(path):
 expected=(root/path).read_bytes()
 for i in range(3):
  try:
   with urllib.request.urlopen(url+path,timeout=25) as r:
    assert r.read()==expected,path
   return
  except Exception:
   if i==2:raise
   time.sleep(2**i)
tracks=json.loads((root/'speech-index.js').read_text().split('=',1)[1].split(';')[0])
paths=['speech-index.js','speech.js','sw.js','index.html','about/breakfast.mp3','about/breakfast-sk.mp3']
for lang,t in tracks.items():
 paths.extend('speech/'+h[:20]+'.bin' for h,n in t['packs'])
 keys=['terms.train.s','terms.ft.s','meeting.6.claim','duels.mcp-a2a.rule','ui.intro']+['floors.%s.intro'%n for n in range(1,12)]
 paths.extend('speech/direct/'+lang+'/'+k+'.mp3' for k in keys)
 paths.extend(f'speech/direct/{lang}/{version}/{k}.mp3' for k,version in t.get('direct',{}).items())
with cf.ThreadPoolExecutor(4) as pool:list(pool.map(check,paths))
print('Verified',len(paths),'files from GitHub Pages')
