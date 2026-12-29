"""Audit audio. --write-direct materializes missing MP3s for a preview build."""
from pathlib import Path
import json,hashlib,sys,re,subprocess,concurrent.futures as cf
root=Path(__file__).resolve().parents[1]
tracks=json.loads((root/'speech-index.js').read_text().split('=',1)[1].split(';')[0])
def inspect(lang):
 t=tracks[lang]
 packs=[]
 for h,n in t['packs']:
  assert re.fullmatch('[a-f0-9]{64}',h)
  data=(root/'speech'/(h[:20]+'.bin')).read_bytes()
  assert len(data)==n and hashlib.sha256(data).hexdigest()==h
  packs.append(data)
 out=root/'speech/direct'/lang
 samples={}
 for k,(i,a,n) in t['clips'].items():
  assert re.fullmatch('[a-zA-Z0-9._-]+', k)
  assert 0<=i<len(packs) and a>=0 and n>0
  b=packs[i][a:a+n]
  assert len(b)==n and b.startswith(b'ID3'),k
  revision=t.get('direct',{}).get(k,'')
  assert not revision or re.fullmatch(r'[0-9]+(?:\.[0-9]+){1,3}',revision)
  p=out/revision/(k+'.mp3')
  if '--write-direct' in sys.argv:p.parent.mkdir(parents=True,exist_ok=True)
  if '--write-direct' in sys.argv and not p.exists():p.write_bytes(b)
  if p.exists():assert p.read_bytes()==b,k
  elif '--partial' not in sys.argv:raise AssertionError(k)
  samples.setdefault((i,a,n),k)
 for i,b in enumerate(packs):
  pos=0
  for _,start,n in sorted(x for x in samples if x[0]==i):
   assert pos==start
   pos+=n
  assert pos==len(b)
 assert set(t.get('direct',{}))<=set(t['clips'])
 print(lang,'packs',len(packs),'keys',len(t['clips']),'unique',len(samples),'direct',sum((out/t.get('direct',{}).get(k,'')/(k+'.mp3')).is_file() for k in t['clips']),flush=True)
 if '--decode' in sys.argv:
  def check(item):
   (i,a,n),k=item
   pcm=subprocess.check_output(['ffmpeg','-loglevel','error','-xerror','-f','mp3','-i','-','-ac','1','-ar','8000','-f','s16le','-'],input=packs[i][a:a+n])
   assert len(pcm)>3200 and any(pcm),k
   return len(pcm)/16000
  with cf.ThreadPoolExecutor(5) as pool:
   print(lang,'decoded seconds',round(sum(pool.map(check,samples.items())),2),flush=True)
if __name__=='__main__':
 assert set(tracks)=={'sk','en'}
 for lang in ['sk','en']:inspect(lang)
