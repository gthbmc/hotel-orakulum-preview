(() => {
  const {packs, clips} = window.hotelSpeechIndex;
  const labels = () => (window.hotelSpeechLabels[document.documentElement.lang] || window.hotelSpeechLabels.en).split('|');
  const speeds = [.85, 1, 1.15, 1.3];
  const key = 'hotel-speech:' + location.pathname.replace(/[^/]*$/, '');
  const player = new Audio();
  const url = i => new URL('speech/' + packs[i][0].slice(0,20) + '.bin', document.baseURI).href;
  const urls = packs.map((_,i)=>url(i));
  const size = packs.reduce((s,p)=>s+p[1],0);
  let mode = 0, speed = 1, generation = 0, objectURL, current, controller, loading, storageEpoch = 0;
  let stored = new Set(), cache, failed = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if ([0,1,2,3].includes(saved?.mode)) mode=saved.mode;
    if (speeds.includes(saved?.speed)) speed=saved.speed;
  } catch {}
  const icon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="waves" d="M16 9q3 3 0 6m3-9q6 6 0 12"/><path class="mute" d="M16 10l5 5m0-5-5 5"/></svg>';
  const settings = () => '<button type="button" class="sound-toggle" aria-label="'+labels()[0]+'" aria-haspopup="dialog" title="'+labels()[0]+'">'+icon+'</button>';
  const button = (ids, label='', kind='') => {
    const list=ids.split(' ').filter(id=>clips[id]);
    if (!list.length) return '';
    const name=labels()[10]+(label?' · '+label:'');
    return '<button type="button" class="voice '+kind+'" data-speak="'+list.join(' ')+'" aria-label="'+name.replaceAll('"','&quot;')+'" title="'+labels()[10]+'">'+icon+(kind==='sample'?labels()[9]+' · EN':'')+'</button>';
  };
  const error = document.createElement('div');
  error.className='sound-error'; error.role='status'; document.body.append(error);
  let timer;
  function warn(){
    error.textContent=labels()[11];clearTimeout(timer);
    timer=setTimeout(()=>error.textContent='',2600);
  }
  function stop(){
    ++generation;
    controller?.abort();
    player.onended=player.onerror=null;
    player.pause();
    if(objectURL) {
      player.removeAttribute('src');player.load();
      URL.revokeObjectURL(objectURL);objectURL=null;
    }
    document.querySelectorAll('.speaking').forEach(b=>{b.classList.remove('speaking');b.removeAttribute('aria-pressed');b.title=labels()[10]});
    current=null;
  }
  const dialog=document.createElement('dialog');
  dialog.className='sound-panel light';dialog.setAttribute('aria-labelledby','sound-heading');
  document.body.append(dialog);
  const el=s=>dialog.querySelector(s);
  function paint(){
    if(!dialog.open)return;
    const t=labels();
    const bytes=[...stored].reduce((s,i)=>s+packs[i][1],0);
    const fmt=n=>(n/1e6).toLocaleString(document.documentElement.lang,{maximumFractionDigits:1});
    el('progress').value=bytes/size;
    el('output').textContent=fmt(bytes)+' / '+fmt(size)+' MB'+(failed?' · '+t[11]:'');
    el('.download').textContent=loading?t[8]:t[6];
    el('.download').disabled=!cache||bytes===size;
    el('.remove').textContent=t[7];
    el('.remove').disabled=!cache||!bytes||!!loading;
  }
  async function refresh(){
    try{
      cache=await caches.open(key);
      const keys=new Set((await cache.keys()).map(x=>x.url));
      stored=new Set(urls.flatMap((u,i)=>keys.has(u)?[i]:[]));
    } catch {cache=null;failed=true}
    paint();
  }
  async function get(i,signal,required=false){
    const u=urls[i], epoch=storageEpoch;
    const c=cache || await window.caches?.open(key).catch(()=>null);
    const hit=await c?.match(u).catch(()=>null);
    if(hit){
      const bytes=await hit.arrayBuffer();
      if(bytes.byteLength===packs[i][1])return bytes;
      await c.delete(u);stored.delete(i);
    }
    const res=await fetch(u,{signal,cache:'no-store'});
    if(!res.ok)throw Error('fetch');
    const data=await res.arrayBuffer();
    if(data.byteLength!==packs[i][1])throw Error('length');
    if(window.crypto?.subtle){
      const hash=await crypto.subtle.digest('SHA-256',data);
      if(Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')!==packs[i][0])throw Error('digest');
    }
    if(!signal.aborted && epoch===storageEpoch && c){
      try{await c.put(u,new Response(data));if(epoch===storageEpoch){stored.add(i);paint()}}catch(e){if(required)throw e}
    }
    return data;
  }
  function play(ids,origin){
    const same=current===origin && origin;
    stop();
    if(same || document.hidden)return;
    const token=generation;
    current=origin;
    controller=new AbortController();
    const signal=controller.signal;
    const list=ids.split(' ').filter(id=>clips[id]);
    function failure(e){
      if(generation!==token)return;
      stop(); if(origin || e?.name!=='NotAllowedError')warn();
    }
    async function next(){
      if(generation!==token)return;
      if(!list.length){stop();return}
      const id=list.shift();
      const scope=document.querySelector('#view:not([hidden])')||document.getElementById('home');
      const b=origin||scope.querySelector('[data-speak~="'+id+'"]');
      if(!origin)current=b;
      for(const x of document.querySelectorAll('.speaking')){
        x.classList.remove('speaking');x.removeAttribute('aria-pressed');x.title=labels()[10];
      }
      if(b){b.classList.add('speaking');b.setAttribute('aria-pressed','true');b.title=labels()[8]}
      const [i,start,length]=clips[id];
      const data=await get(i,signal);
      if(token!==generation)return;
      if(objectURL)URL.revokeObjectURL(objectURL);
      objectURL=URL.createObjectURL(new Blob([data.slice(start,start+length)],{type:'audio/mpeg'}));
      player.src=objectURL;player.playbackRate=speed;
      player.onerror=failure;
      player.onended=()=>next().catch(failure);
      await player.play();
    }
    next().catch(failure);
  }
  function apply(){
    document.documentElement.dataset.sound=mode;
    try{localStorage.setItem(key,JSON.stringify({speed,mode}))}catch{}
    el('.hint').hidden=mode!==2;
  }
  function openPanel(){
    stop();const t=labels();
    const close=HOTEL.languages[document.documentElement.lang].ui.close;
    dialog.innerHTML='<header><h2 id="sound-heading">'+t[0]+'</h2><button aria-label="'+close+'" class="dismiss">×</button></header>'+
      '<small>EN · '+t[12]+'<br>k2-fsa ZipVoice · Kokoro<br>Kyutai Pocket TTS · OpenAI Sound</small><div class="modes-audio">'+t.slice(1,5).map((s,i)=>'<label><input name="listening" type="radio" value="'+i+'" '+(i===mode?'checked':'')+'>'+s+'</label>').join('')+'</div>'+
      '<p class="hint">'+t[13]+'</p><label class="speed">'+t[5]+'<select>'+speeds.map(s=>'<option value="'+s+'" '+(s===speed?'selected':'')+'>'+s.toLocaleString(document.documentElement.lang)+'×</option>').join('')+'</select></label>'+
      '<progress max="1" value="0"></progress><output></output><button class="download"></button><button class="remove"></button>';
    el('.hint').hidden=mode!==2;
    el('.dismiss').onclick=()=>dialog.close();
    el('select').onchange=e=>{speed=+e.target.value;apply()};
    el('.modes-audio').onchange=e=>{mode=+e.target.value;apply()};
    el('.download').onclick=download;
    el('.remove').onclick=async()=>{
      ++storageEpoch;
      try{await caches.delete(key);stored.clear();cache=null;failed=false;await refresh()}catch{failed=true;paint()}
    };
    dialog.showModal();paint();refresh();
  }
  async function download(){
    if(loading){loading.abort();return}
    const batch=loading=new AbortController();
    failed=false;paint();
    let i=0;
    async function worker(){
      while(i<packs.length&&!batch.signal.aborted){
        const index=i++;
        if(!stored.has(index))await get(index,batch.signal,true);
      }
    }
    try{
      await Promise.all([worker(),worker(),worker()]);
      // Retire superseded packs only after an explicit, successful offline download.
      if(!batch.signal.aborted && stored.size===packs.length){
        const valid=new Set(urls);
        for(const req of await cache.keys()){
          if(batch.signal.aborted)break;
          if(!valid.has(req.url))await cache.delete(req);
        }
      }
    }
    catch{if(!batch.signal.aborted)failed=true;batch.abort()}
    finally{loading=null;await refresh()}
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b?.matches('.sound-toggle,[data-speak]')){
      e.preventDefault();e.stopPropagation();
      if(b.matches('.sound-toggle'))openPanel();else play(b.dataset.speak,b);
    }else if(e.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    }
  },true);
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  document.addEventListener('toggle',e=>{if(e.target.matches('details:not([open])')&&current&&e.target.contains(current))stop()},true);
  window.addEventListener('pagehide',stop);
  document.documentElement.dataset.sound=mode;
  window.HotelSpeech={button,settings,stop,auto(ids,learn){if(mode===3||mode===2&&learn)play(ids)},home(){
    document.getElementById('sound-demo').innerHTML=button('ui.intro ui.badge ui.greeting',labels()[9],'sample')+'<small style="display:block;margin-top:5px">'+labels()[12]+'</small>';
    for(const b of document.querySelectorAll('.modes [data-go]')){
      b.parentElement.querySelector('.voice')?.remove();
      b.insertAdjacentHTML('afterend',button('ui.'+b.dataset.go+' ui.'+b.dataset.go+'Intro',b.querySelector('strong').textContent));
    }
    for(const k of ['trustStory','keysStory','lockStory']){
      document.querySelector('[data-text="'+k+'"]').insertAdjacentHTML('beforeend',button('ui.'+k.replace('Story','')+' ui.'+k));
    }
  }};
})();
