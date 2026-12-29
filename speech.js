(() => {
  const tracks = window.hotelSpeechTracks;
  const packURL = ([hash]) => new URL('speech/'+hash.slice(0,20)+'.bin', document.baseURI).href;
  const valid = new Set(Object.values(tracks).flatMap(t=>t.packs.map(packURL)));
  let track, packs, clips, urls, size, initialLookup;
  const choices = {};
  function select(code) {
    const next = choices[code] || (code==='sk'?'sk':'en');
    if(next===track)return;
    stop();
    loading?.abort();
    loading=null;
    ++storageEpoch;
    checking=false;
    track=next;
    window.hotelSpeechIndex=tracks[track];
    ({packs,clips}=tracks[track]);
    urls=packs.map(packURL);
    size=packs.reduce((s,p)=>s+p[1],0);
    stored=new Set();
    cache=null;
    failed=false;
    initialLookup=refresh();
  }
  const labels = () => (window.hotelSpeechLabels[document.documentElement.lang] || window.hotelSpeechLabels.en).split('|');
  const speeds = [.85, 1, 1.15, 1.3];
  const key = 'hotel-speech:' + location.pathname.replace(/[^/]*$/, '');
  const player = new Audio();
  let mode = 0, speed = 1, generation = 0, objectURL, current, controller, loading, storageEpoch = 0;
  let stored = new Set(), cache, failed = false, checking=false, refreshId=0;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for(const lang of Object.keys(HOTEL.languages)){
      if(['sk','en'].includes(saved?.choices?.[lang]))choices[lang]=saved.choices[lang];
    }
    if ([0,1,2,3].includes(saved?.mode)) mode=saved.mode;
    if (speeds.includes(saved?.speed)) speed=saved.speed;
  } catch {}
  const icon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="waves" d="M16 9q3 3 0 6m3-9q6 6 0 12"/><path class="mute" d="M16 10l5 5m0-5-5 5"/></svg>';
  const settings = () => '<button type="button" class="sound-toggle" aria-label="'+labels()[0]+'" aria-haspopup="dialog" title="'+labels()[0]+'">'+icon+'</button>';
  const button = (ids, label='', kind='') => {
    const list=ids.split(' ').filter(id=>clips[id]);
    if (!list.length) return '';
    const name=labels()[10]+(label?' · '+label:'');
    return '<button type="button" class="voice '+kind+'" data-speak="'+list.join(' ')+'" aria-label="'+name.replaceAll('"','&quot;')+'" title="'+labels()[10]+'">'+icon+(kind==='sample'?labels()[9]+' · '+track.toUpperCase():'')+'</button>';
  };
  const error = document.createElement('div');
  error.className='sound-error'; error.role='status'; document.body.append(error);
  let timer;
  function warn(reason){
    error.textContent=labels()[11]+(reason?" · "+reason:"");clearTimeout(timer);
    timer=setTimeout(()=>error.textContent='',2600);
  }
  function stop(){
    ++generation;
    controller?.abort();
    player.onended=player.onerror=null;
    player.pause();
    if(player.hasAttribute("src")) {
      player.removeAttribute('src');player.load();
      if(objectURL)URL.revokeObjectURL(objectURL);objectURL=null;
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
    el('.track select').disabled=!!loading;
    const t=labels();
    const bytes=[...stored].reduce((s,i)=>s+packs[i][1],0);
    const fmt=n=>(n/1e6).toLocaleString(document.documentElement.lang,{maximumFractionDigits:1});
    el('progress').value=bytes/size;
    el('output').textContent=fmt(bytes)+' / '+fmt(size)+' MB'+(failed?' · '+t[11]:'');
    el('.download').textContent=loading?t[8]:t[6];
    el('.download').disabled=checking||!cache||bytes===size;
    el('.remove').textContent=t[7];
    el('.remove').disabled=checking||!cache||!bytes||!!loading;
  }
  async function validPack(bytes,pack){
    if(bytes.byteLength!==pack[1])return false;
    if(!window.crypto?.subtle)return true;
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')===pack[0];
  }
  async function refresh(verify=false){
    const files=urls, expected=packs, run=++refreshId;
    checking=verify;paint();
    const epoch=storageEpoch;
    try{
      const c=await caches.open(key);
      const keys=new Set((await c.keys()).map(x=>x.url));
      if(epoch!==storageEpoch||run!==refreshId)return;
      const found=new Set(files.flatMap((u,i)=>keys.has(u)?[i]:[]));
      if(verify){
        for(const i of found){
          if(epoch!==storageEpoch||run!==refreshId)return;
          const hit=await c.match(files[i]);
          if(!hit || !await validPack(await hit.arrayBuffer(),expected[i])){
            found.delete(i);
            if(hit)await c.delete(files[i]);
          }
        }
      }
      if(epoch!==storageEpoch||run!==refreshId)return;
      cache=c;
      stored=found;
    } catch {if(epoch!==storageEpoch||run!==refreshId)return;cache=null;failed=true}
    checking=false;paint();
  }
  async function get(i,signal,required=false){
    const u=urls[i], epoch=storageEpoch, pack=packs[i];
    const c=cache || await window.caches?.open(key).catch(()=>null);
    const hit=await c?.match(u).catch(()=>null);
    if(hit){
      const bytes=await hit.arrayBuffer();
      if(await validPack(bytes,pack))return bytes;
      await c.delete(u);if(epoch===storageEpoch){stored.delete(i);paint()}
    }
    if(signal.aborted)throw new DOMException('Aborted','AbortError');
    const req=new AbortController();
    const cancel=()=>req.abort();
    signal.addEventListener('abort',cancel,{once:true});
    const timeout=setTimeout(cancel,required?30000:10000);
    let data;
    try{
      const res=await fetch(u,{signal:req.signal,cache:'no-store'});
      if(!res.ok)throw Error('HTTP '+res.status);
      data=await res.arrayBuffer();
      if(!await validPack(data,pack))throw Error('digest');
    }finally{
      clearTimeout(timeout);
      signal.removeEventListener('abort',cancel);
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
    clearTimeout(timer);error.textContent='';
    current=origin;
    controller=new AbortController();
    const signal=controller.signal;
    const list=ids.split(' ').filter(id=>clips[id]).flatMap(id=>{
      const translation=id.endsWith('.en')?id.slice(0,-2)+'label':id+'Label';
      return clips[translation]?[id,translation]:[id];
    });
    function failure(e){
      if(generation!==token)return;
      stop(); if(origin || e?.name!=='NotAllowedError')warn(e?.name==='NotAllowedError'?'▶':e?.message?.startsWith('HTTP ')?e.message:e?.name==='TypeError'?'NET':'MP3');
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
      const [i,startOffset,length]=clips[id];
      // Preserve the tap gesture when online. Prefer verified offline packs when present.
      // A reload can finish before the first cache inventory. Consult it
      // before using the network, even when navigator.onLine is misleading.
      if(!cache && initialLookup)await initialLookup;
      if(token!==generation)return;
      const nativeFirst=navigator.onLine!==false && !stored.has(i);
      const routes=[nativeFirst,!nativeFirst];
      let attempt=0;
      async function start(){
        if(token!==generation)return;
        const native=routes[attempt++];
        let handled=false, watchdog;
        const clear=()=>clearTimeout(watchdog);
        function retry(e){
          if(handled || token!==generation)return;
          handled=true;
          clear();
          player.onerror=player.onended=null;
          player.pause();
          if(attempt<routes.length && e?.name!=='NotAllowedError')return start();
          failure(e);
        }
        try {
          let src;
          if(native){
            // Preserve the original URLs for tabs still running the older script.
            const revision=tracks[track].direct?.[id];
            src=new URL('speech/direct/'+track+'/'+(revision?revision+'/':'')+id+'.mp3',document.baseURI).href;
          }
          else {
            const data=await get(i,signal);
            if(token!==generation)return;
            src=URL.createObjectURL(new Blob([data.slice(startOffset,startOffset+length)],{type:'audio/mpeg'}));
          }
          if(objectURL)URL.revokeObjectURL(objectURL);
          objectURL=native?null:src;
          player.onerror=retry;
          watchdog=setTimeout(()=>retry(new Error('timeout')),8000);
          player.onended=()=>{handled=true;next().catch(failure)};
          player.src=src;
          player.playbackRate=speed;
          await player.play();
          clear();
        }catch(e){return retry(e)}
      }
      await start();
    }
    next().catch(failure);
  }
  function apply(){
    document.documentElement.dataset.sound=mode;
    try{localStorage.setItem(key,JSON.stringify({speed,mode,choices}))}catch{}
    el('.hint').hidden=mode!==2;
  }
  function openPanel(){
    stop();const t=labels();
    const close=HOTEL.languages[document.documentElement.lang].ui.close;
    dialog.innerHTML='<header><h2 id="sound-heading">'+t[0]+'</h2><button aria-label="'+close+'" class="dismiss">×</button></header>'+
      '<small>'+t[12]+' · ElevenLabs</small>'+
      '<label class="speed track">'+t[0]+'<select><option lang="sk" value="sk">Slovenčina</option><option lang="en" value="en">English</option></select></label>'+
      '<div class="modes-audio">'+t.slice(1,5).map((s,i)=>'<label><input name="listening" type="radio" value="'+i+'" '+(i===mode?'checked':'')+'>'+s+'</label>').join('')+'</div>'+
      '<p class="hint">'+t[13]+'</p><label class="speed">'+t[5]+'<select>'+speeds.map(s=>'<option value="'+s+'" '+(s===speed?'selected':'')+'>'+s.toLocaleString(document.documentElement.lang)+'×</option>').join('')+'</select></label>'+
      '<progress max="1" value="0"></progress><output></output><button class="download"></button><button class="remove"></button>';
    el('.hint').hidden=mode!==2;
    el('.dismiss').onclick=()=>dialog.close();
    const picker=el('.track select');
    picker.value=track;
    picker.onchange=()=>{
      const lang=document.documentElement.lang;
      choices[lang]=picker.value;
      select(lang);
      apply();
      updateDemo();
      paint();
      refresh(true);
    };
    el('.speed:not(.track) select').onchange=e=>{speed=+e.target.value;apply()};
    el('.modes-audio').onchange=e=>{mode=+e.target.value;apply()};
    el('.download').onclick=download;
    el('.remove').onclick=async()=>{
      stop();
      const epoch=++storageEpoch, c=cache;
      const keep=new Set(tracks[track==='sk'?'en':'sk'].packs.map(packURL));
      cache=null;paint();
      try{
        for(const req of await c.keys()){
          if(epoch!==storageEpoch)return;
          if(!keep.has(req.url))await c.delete(req);
        }
        failed=false;
      }catch{failed=true}
      finally{if(epoch===storageEpoch)await refresh()}

    };
    dialog.showModal();paint();refresh(!loading);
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
        const c=cache;
        for(const req of await c.keys()){
          if(batch.signal.aborted)break;
          if(!valid.has(req.url))await c.delete(req);
        }
      }
    }
    catch{if(!batch.signal.aborted)failed=true;batch.abort()}
    finally{if(loading===batch){loading=null;await refresh()}}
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
  function updateDemo(){
    const demo=document.getElementById('sound-demo');
    if(new URLSearchParams(location.search).get('sample')==='tray'){
      demo.innerHTML=button('terms.train.s','Elemír','sample');
      const sample=demo.querySelector('button');
      sample.lastChild.textContent=(document.documentElement.lang==='sk'?'Vypočuť príbeh s podnosom':'Play tray story')+' · '+track.toUpperCase();
      sample.setAttribute('aria-label',sample.textContent);
      return;
    }
    demo.innerHTML=button('ui.intro ui.badge ui.greeting',labels()[9],'sample')+'<small style="display:block;margin-top:5px">'+labels()[12]+'</small>';
  }
  window.HotelSpeech={select,button,settings,stop,auto(ids,learn){if(mode===3||mode===2&&learn)play(ids)},home(){
    updateDemo();
    for(const b of document.querySelectorAll('.modes [data-go]')){
      b.parentElement.querySelector('.voice')?.remove();
      b.insertAdjacentHTML('afterend',button('ui.'+b.dataset.go+' ui.'+b.dataset.go+'Intro',b.querySelector('strong').textContent));
    }
    for(const k of ['trustStory','keysStory','lockStory']){
      document.querySelector('[data-text="'+k+'"]').insertAdjacentHTML('beforeend',button('ui.'+k.replace('Story','')+' ui.'+k));
    }
  }};
})();
