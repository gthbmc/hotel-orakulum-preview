window.HotelAwards = function createAwards({view, show, elemir, litOnce, escapeHtml: esc, context, active}) {
  // Public landing page, independent from the installed app and its storage.
  const shareRoot = 'https://moderndpo.eu/hotel/';
  const brand = shareRoot.replace(/^https:\/\//, '').replace(/\/$/, '');
  const stages = [[1,2], [3,4], [5,6,7], [8,9], [10,11]];
  const groups = stages.map(group => group.flatMap(n => HOTEL.floors[n - 1].ids));
  const metals = ['#ca8959','#9cabb8','#d59f2a','#b0cdd1','#f0c66c'];
  const roman = ['I', 'II', 'III', 'IV', 'V'];
  const earned = () => groups.map(ids => ids.every(id => litOnce.has(id)));
  const copy = () => HOTEL.awards[context().language];
  const key = color => `<svg class="aw-key" viewBox="0 0 30 58" fill="none" stroke="${color}" stroke-width="4" aria-hidden="true">
    <circle cx="15" cy="14" r="10"/><path d="M15 24V56M15 43H26M15 53H23"/></svg>`;
  const icon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const send = icon('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>');
  const duplicate = icon('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2"/>');
  const lock = icon('<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>');
  const download = icon('<path d="M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5"/>');
  const linkIcon = icon('<path d="m9 15 6-6m-2-2 2-2a4 4 0 1 1 6 6l-3 3a4 4 0 0 1-5 0M11 17l-2 2a4 4 0 0 1-6-6l3-3a4 4 0 0 1 5 0"/>');
  const tabs = ['cert', 'card', 'game'];
  const $ = sel => view.querySelector(sel);
  function entry() {
    const u = copy(), keys = earned(), count = keys.filter(Boolean).length;
    return `<button data-awards="keys">${key(metals[keys.lastIndexOf(true)] || 'currentColor')}<span>${u.heading}</span><b>${count}/5</b></button>
      <button data-awards="game" aria-label="${u.game}" title="${u.game}">${send}</button>`;
  }

  function result(before) {
    if (!before) return '';
    const u = copy(), keys = earned();
    const won = keys.flatMap((ok,i) => ok && !before[i] ? [i] : []);
    if (!won.length) return '';
    const full = keys.every(Boolean);
    return `<button class="aw-won" data-awards="${full ? 5 : won[0]}">
      ${key(metals[won[0]])}<span>${u.newKey}<strong>${won.map(i => u.k[i]).join(' · ')}</strong>
      ${full ? u.t[5] + ' · ' : ''}${u.open}</span><span aria-hidden="true">›</span></button>`;
  }

  function initial(mode) {
    const keys = earned(), demo = mode === 'demo';
    const stage = /^[0-5]$/.test(mode) ? +mode : demo ? 0 :
      keys.every(Boolean) ? 5 : Math.max(0, keys.lastIndexOf(true));
    return { k: 'awards', kind: mode === 'game' ? 'game' : 'cert', stage, previous: stage === 5 ? 4 : stage,
      demo, name: demo ? 'Alex Novák' : '', showName: false, date: new Date() };
  }

  function syllabus(group, u) {
    const { terms, FLOORS, language } = context();
    const selection = group === 5 ? [0,1,2,3,4] : [group];
    return `<details class="aw-index" data-group="aw-index"><summary>${u.areas[0]}</summary>
      ${selection.map(i => `<section>
        <h3>${u.t[i]}</h3><p>${u.areas[i + 1]}</p>
        ${stages[i].map(n => {
          const f = FLOORS[n - 1];
          return `<details data-group="aw-${n}"><summary>${esc(f.sec)}</summary>
            <ul>${f.ids.map(id => {
              const {label, en} = terms[id];
              const local = language !== 'en' && label && label.toLowerCase() !== en.toLowerCase();
              return `<li>${local ? `<span>${esc(label)}</span>` : ''}<span lang="en">${esc(en)}</span></li>`;
            }).join('')}</ul></details>`;
        }).join('')}</section>`).join('')}</details>`;
  }

  function rack(s, u, keys) {
    const i = s.stage, full = i === 5;
    return `<div class="aw-keys" role="group" aria-label="${esc(u.unlocked)}">
      ${keys.map((has, j) => `<button data-stage="${j}" data-locked="${!has}" aria-pressed="${j === i}"
        aria-label="${esc(`${u.stage} ${roman[j]} · ${u.k[j]} · ${has ? u.unlocked : u.locked}`)}">
        ${key(has ? metals[j] : 'currentColor')}
        <span>${u.k[j]}</span><b>${roman[j]}</b>${has ? '' : lock}</button>`).join('')}</div>
      <div class="aw-meta">
        <span>${full ? u.t[5] : `${u.stage} ${roman[i]} · ${u.k[i]}`}</span>
        <button data-full aria-pressed="${full}">${keys.every(Boolean) ? '' : lock}${u.all}</button>
      </div>`;
  }

  function locked(i, u, keys) {
    const full = i === 5;
    const count = full ? keys.filter(Boolean).length : groups[i].filter(id => litOnce.has(id)).length;
    const total = full ? 5 : groups[i].length;
    return `<section class="aw-locked">
      <div>${lock}${u.locked}</div><h3>${u.t[i]}</h3>
      <div class="aw-count"><progress max="${total}" value="${count}" aria-label="${esc(u.t[i])}"></progress><b>${count} / ${total}</b></div>
      <p>${full ? u.fullRule : u.rule}</p>
      ${full ? '' : `<div class="aw-floors">${stages[i].map(n => {
        const f = context().FLOORS[n - 1];
        return `<button data-floor="${n}"><span>${n}. ${esc(f.name)}</span><b>${f.ids.filter(id => litOnce.has(id)).length} / ${f.ids.length}</b> ›</button>`;
      }).join('')}</div>`}
    </section>`;
  }

  function editor(s, u, url) {
    const game = s.kind === 'game', cert = s.kind === 'cert';
    return `<div class="aw-editor">
      <canvas class="aw-canvas" role="img"></canvas>
      ${game ? '' : `<div class="aw-person">
        ${cert ? '' : `<label class="aw-check"><input type="checkbox" id="aw-opt" ${s.showName ? 'checked' : ''}>${u.show}</label>`}
        <input id="aw-name" type="text" autocomplete="off" dir="auto" maxlength="64" spellcheck="false"
          placeholder="${esc(u.who)}" aria-label="${esc(u.who)}" aria-describedby="aw-privacy" ${cert || s.showName ? '' : 'hidden'}>
        <small id="aw-privacy" ${cert || s.showName ? '' : 'hidden'}>${u.privacy}</small>
      </div>`}
      <div class="aw-actions">
        <button data-share disabled>${send}${u.shareImage}</button>
        <button data-save disabled>${download}${cert ? u.download : u.save}</button>
      </div>
      <div class="aw-fallback" role="status" hidden>
        <span></span>
        ${cert ? `<button data-save-image hidden>${download}${u.save}</button>` : ''}
        <p hidden></p>
      </div>
      <div class="aw-url">
        ${cert ? `<button data-share-pdf hidden disabled>${send}${u.sharePDF}</button>` : ''}
        <span>${esc(url.replace(/^https:\/\//,''))}</span>
        <button data-copy>${linkIcon}${u.link}</button>
      </div>
      <div class="aw-status" role="status"></div>
      <button data-retry hidden>${u.retry}</button>
    </div>`;
  }

  function render(focus) {
    const s = active(), u = copy(), game = s.kind === 'game', i = s.stage;
    const keys = earned().map(v => s.demo || v);
    const available = game || (i === 5 ? keys.every(Boolean) : keys[i]);
    const lang = context().language;
    const url = shareRoot + (lang === 'sk' ? '' : 'en.html') + '?lang=' + lang;
    const label = s.demo ? `${u.demo} · ${u.heading}` : u.heading;
    const menu = tabs.map((type, j) => `<button data-kind="${type}" aria-pressed="${s.kind === type}">${[u.tab, u.card, u.game][j]}</button>`).join('');
    show(`<span class="ti">${label}</span>`, `<div class="aw-panel">
      <div class="aw-tabs" role="group" aria-label="${esc(u.preview)}">${menu}</div>
      ${game ? '' : rack(s, u, keys)}
      ${available ? editor(s, u, url) : locked(i, u, keys)}
      ${syllabus(game ? 5 : i, u)}
    </div>`);
    if (available) bindEditor(s, u, url);
    if (focus) $(focus)?.focus({ preventScroll: true });
  }

  function bindEditor(s, u, url) {
    const { language: lang, pack } = context();
    const {kind, stage: i} = s;
    const game = kind === 'game', cert = kind === 'cert', j = Math.min(i, 4);
    const canvas = $('.aw-canvas'), person = $('#aw-name'), opt = $('#aw-opt');
    const share = $('[data-share]'), save = $('[data-save]'), copyLink = $('[data-copy]');
    const sharePDF = $('[data-share-pdf]'), saveImage = $('[data-save-image]');
    const status = $('.aw-status'), fallback = $('.aw-fallback'), retry = $('[data-retry]');
    const title = game ? 'Hotel Orákulum' : u.t[i];
    const date = new Intl.DateTimeFormat(pack.locale, {day:'numeric', month:'long', year:'numeric'}).format(s.date);
    const text = game ? u.invite : s.demo ? `${u.demo} · Hotel Orákulum · ${title}` : u.earned.replace('{t}',title);
    const filename = ['hotel-orakulum', game ? '' : s.demo ? 'demo' : '', game ? '' : i === 5 ? 'I-V' : roman[i], lang].filter(Boolean).join('-');
    const options = {kind, title, stage: j + 1, date, ui:u, lang, brand, demo:s.demo && !game,
      color:metals[j], character: elemir('key', game ? 'ok' : undefined)};
    let revision = 0, timer, image, pdf;
    function manual(type) {
      fallback.hidden = false;
      fallback.querySelector('span').textContent = type === 'image' ? u.attach : u.manual;
      if (saveImage) saveImage.hidden = type !== 'image';
      const p = fallback.querySelector('p');
      p.hidden = type !== 'link';
      if (!p.hidden) p.textContent = text + '\n' + url;
    }
    // Test the exact single attachment. Some targets prefer the URL when
    // given a mix of files and text, even when canShare accepts that mix.
    function canSend(file) {
      try {
        return typeof navigator.share === 'function' &&
          (!navigator.canShare || navigator.canShare({files:[file]}));
      } catch {
        return false;
      }
    }
    function configureButtons() {
      const native = canSend(image);
      const clipboard = window.ClipboardItem && navigator.clipboard?.write;
      share.hidden = !native && !clipboard && !cert;
      share.innerHTML = native ? send + u.shareImage : clipboard ? duplicate + u.copyImage : download + u.save;
      share.onclick = native ? () => sendFile(image) : clipboard ? copyImage : () => downloadFile(image);
      if (sharePDF) {
        sharePDF.hidden = !canSend(pdf);
        sharePDF.disabled = false;
      }
      share.disabled = save.disabled = false;
    }
    function prepare(delay = 0) {
      const current = ++revision;
      clearTimeout(timer);
      image = pdf = undefined;
      share.disabled = save.disabled = true;
      if (sharePDF) sharePDF.disabled = true;
      status.textContent = '';
      fallback.hidden = retry.hidden = true;
      const name = !game && (cert || s.showName) ? s.name.trim().replace(/\s+/g,' ') : '';
      const missing = (cert || (!game && s.showName)) && !name;
      canvas.setAttribute('aria-label', [game ? u.teaser : u.cert, title, name, !game && roman[j]+' / V', !game && date].filter(Boolean).join(' · '));
      timer = setTimeout(async () => {
        if (!canvas.isConnected) return;
        try {
          await window.HotelArt.draw(canvas, {...options, name});
          if (!canvas.isConnected || current !== revision) return;
          if (missing) {
            status.textContent = u.enter;
            return;
          }
          // Prepare before the tap. Web Share requires a live user gesture.
          const [nextImage, nextPdf] = await Promise.all([
            window.HotelArt.file(canvas, 'png', cert ? filename + '-cert' : filename),
            cert ? window.HotelArt.file(canvas, 'cert', filename) : null
          ]);
          if (!canvas.isConnected || current !== revision) return;
          image = nextImage;
          pdf = nextPdf;
          configureButtons();
        } catch {
          if (current !== revision) return;
          status.textContent = u.error;
          retry.hidden = false;
        }
      }, delay);
    }
    if (person) {
      person.value = s.name;
      person.oninput = () => { s.name = person.value; prepare(120); };
      if (opt) opt.onchange = () => {
        s.showName = opt.checked;
        person.hidden = $('#aw-privacy').hidden = !opt.checked;
        if (opt.checked && !person.value) person.focus();
        prepare();
      };
    }
    retry.onclick = () => prepare();
    function downloadFile(file) {
      if (!file) return;
      const obj = URL.createObjectURL(file);
      const a = Object.assign(document.createElement('a'), {href:obj, download:file.name});
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(obj), 60000);
    }
    save.onclick = () => downloadFile(cert ? pdf : image);
    if (saveImage) saveImage.onclick = () => downloadFile(image);
    if (sharePDF) sharePDF.onclick = () => sendFile(pdf);
    async function sendFile(file) {
      if (!file) return;
      fallback.hidden = true;
      status.textContent = '';
      try {
        await navigator.share({files:[file]});
      } catch (e) {
        if (e?.name === 'AbortError') return;
        if (file === image) manual('image');
        if (file === pdf) manual('pdf');
      }
    }
    async function copyImage() {
      const file = image;
      if (!file) return;
      fallback.hidden = true;
      status.textContent = '';
      try {
        await navigator.clipboard.write([new ClipboardItem({'image/png':file})]);
        if (file === image) status.textContent = u.imageCopied;
      } catch {
        if (file === image) manual('image');
      }
    }
    copyLink.onclick = async () => {
      fallback.hidden = true;
      status.textContent = '';
      try {
        await navigator.clipboard.writeText(url);
        status.textContent = u.copied;
      } catch {
        manual('link');
        const range = document.createRange();
        range.selectNodeContents(fallback.querySelector('p'));
        range.setStart(range.startContainer.firstChild, text.length + 1);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    };
    prepare();
  }

  view.addEventListener('click', event => {
    const s = active();
    if (s?.k !== 'awards') return;
    const button = event.target.closest('button');
    if (!button) return;
    const d = button.dataset;
    if (d.kind) {
      s.kind = d.kind;
      render(`[data-kind="${s.kind}"]`);
    } else if (d.stage != null) {
      s.stage = Number(d.stage);
      render(`[data-stage="${s.stage}"]`);
    } else if (d.full != null) {
      if (s.stage === 5) s.stage = s.previous;
      else { s.previous = s.stage; s.stage = 5; }
      render('[data-full]');
    }
  });
  return { entry, earned, result, initial, render };
};
