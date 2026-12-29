{
  const $ = s => document.querySelector(s), view = $('#view');
  const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const shuffle = a => {
    a = [ ...a ];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.random() * (i + 1) | 0;
      [a[i], a[j]] = [ a[j], a[i] ];
    }
    return a;
  };
  const speech = window.HotelSpeech || {stop(){},auto(){},home(){},button:()=>'',settings:()=>''};
  const voice = (id, label='', kind='') => speech.button(id,label,kind);
  const say = (t, part, label='') => voice('terms.'+t.id+'.'+part,label,part==='en'?'pronounce':'');
  let translating = false;
  const { languages } = HOTEL;
  const termIds = HOTEL.floors.flatMap(f => f.ids);
  const languageKey = 'orakulum-language';
  const storageKey = 'orakulum-v1', reviewDays = [ 0, 0, 0, 1, 3, 7, 16, 35, 90 ];
  const supported = code => Object.hasOwn(languages, code);
  function resolveLanguage(code) {
    if (supported(code)) return code;
    if (code === 'ga' || code === 'mt') return 'en';
  }
  function initialLanguage() {
    const requested = resolveLanguage(new URLSearchParams(location.search).get('lang'));
    if (requested) return requested;
    try {
      const last = resolveLanguage(localStorage.getItem(languageKey));
      if (last) return last;
      if (localStorage.getItem(storageKey)) return 'sk';
    } catch {}
    const preferred = (navigator.language || 'en').toLowerCase().split('-')[0];
    return supported(preferred) ? preferred : 'en';
  }
  let language, pack, plural, FLOORS, DUELS, MEETING, terms;
  function selectLanguage(code) {
    language = code;
    pack = languages[code];
    plural = new Intl.PluralRules(pack.locale);
    document.documentElement.lang = code;
    speech.select?.(code);
    FLOORS = HOTEL.floors.map(f => ({ ...f, ...pack.floors[f.n] }));
    terms = {};
    for (const f of FLOORS) {
      for (const id of f.ids) {
        terms[id] = { id, f, ...HOTEL.terms[id], ...pack.terms[id] };
      }
    }
    DUELS = HOTEL.duels.map(d => {
      const copy = pack.duels[d.id];
      return {
        ...d,
        rule: copy.rule,
        labels: copy.labels,
        q: copy.q.map((text, i) => [text, d.answers[i]])
      };
    });
    MEETING = pack.meeting.map(([claim, explanation], i) => [claim, HOTEL.meeting[i], explanation]);
  }
  function tr(key, args = {}) {
    const value = pack.ui[key];
    const template = typeof value === 'string' ? value : value[plural.select(args.n)] ?? value.other;
    return template.replace(/\{(\w+)\}/g, (_, name) => args[name]);
  }
  function rememberLanguage() {
    try {
      localStorage.setItem(languageKey, language);
    } catch {}
  }
  function syncLink() {
    const url = new URL(location.href);
    if (!url.searchParams.has('lang') || url.searchParams.get('lang') === language) return;
    url.searchParams.set('lang', language);
    try {
      history.replaceState(history.state, '', url.href);
    } catch {}
  }
  const languageList = Object.entries(languages).sort((a, b) => a[1].name.localeCompare(b[1].name, 'en'));
  function languageMenu() {
    const options = languageList.map(([code, lang]) =>
      `<option lang="${code}" value="${code}"${code === language ? ' selected' : ''}>${lang.name}</option>`
    ).join('');
    return `${speech.settings()}<label class="language-switch">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>
      </svg>
      <b aria-hidden="true">${language.toUpperCase()}</b>
      <select data-language aria-label="${tr('language')}">${options}</select>
    </label>`;
  }
  function localizePage() {
    for (const el of document.querySelectorAll('[data-text]')) el.textContent = tr(el.dataset.text);
    const licence = $('[data-text="licence"]');
    const code = {sk:'Kód',cs:'Kód',en:'Code',de:'Code',fr:'Code',pl:'Kod',es:'Código',it:'Codice',pt:'Código',el:'Κώδικας',hu:'Kód',bg:'Код',da:'Kode',et:'Kood',fi:'Koodi',hr:'Kôd',lt:'Kodas',lv:'Kods',nl:'Code',ro:'Cod',sl:'Koda',sv:'Kod'};
    licence.textContent = 'Hotel Orákulum 1.7.4 · '+code[language]+' (MIT)';
    speech.home();
    $('#languages').innerHTML = languageMenu();
    $('#q').placeholder = tr('search', { n: languageList.length });
    $('#q').setAttribute('aria-label', tr('searchLabel'));
    $('.foot a[href*="linkedin.com"]').setAttribute('aria-label', tr('author'));
    const about = $('#about-game');
    if (about) {
      const labels = {"bg": "За играта", "cs": "O hře", "da": "Om spillet", "de": "Über das Spiel", "el": "Σχετικά με το παιχνίδι", "en": "About the game", "es": "Sobre el juego", "et": "Mängust", "fi": "Tietoa pelistä", "fr": "À propos du jeu", "hr": "O igri", "hu": "A játékról", "it": "Il gioco", "lt": "Apie žaidimą", "lv": "Par spēli", "nl": "Over het spel", "pl": "O grze", "pt": "Sobre o jogo", "ro": "Despre joc", "sk": "O hre", "sl": "O igri", "sv": "Om spelet"};
      about.textContent = labels[language];
      about.href = 'about/' + language + '/';
    }
    view.setAttribute('aria-label', tr('activity'));
    const promo = HOTEL.awards[language];
    const imageURL = new URL('share/' + language + '/game/cover.jpg?v=2', document.baseURI);
    const social = {
      title: 'Hotel Orákulum · ' + promo.headline,
      description: promo.description,
      image: imageURL.href,
      'image:alt': 'Hotel Orákulum · ' + promo.teaser + ' · ' + promo.course
    };
    $('meta[name=description]').content = social.description;
    $('meta[property="og:locale"]').content = pack.locale.replace('-', '_');
    for (const [field, value] of Object.entries(social)) {
      $('meta[property="og:' + field + '"]').content = value;
      $('meta[name="twitter:' + field + '"]').content = value;
    }
    const manifest = $('#manifest');
    if (manifest) manifest.href = language === 'sk' ? 'manifest.webmanifest' : `manifest-${language}.webmanifest`;
    for (const el of [$('#storage'), $('#backup')]) {
      if (el.dataset.message) el.textContent = tr(el.dataset.message);
    }
  }
  function setMessage(el, key) {
    el.dataset.message = key;
    el.textContent = key ? tr(key) : '';
  }
  const shortName = t => t.en.replace(/ \((ASI\d+)\)/, '');
  const localLabel = (label, tag = 'small') =>
    language !== 'en' && label ? `<${tag} class="translation">${label}</${tag}>` : '';
  const termHeading = t => `<div><h3 class="term" lang="en">${t.en}${say(t,'en',t.en)}</h3>${localLabel(t.label, 'p')}</div>`;
  selectLanguage(initialLanguage());
  rememberLanguage();
  syncLink();
  localizePage();


  const emptyProgress = (tempo = 5, reset = 0) => ({
    tempo,
    days: [],
    duels: {},
    meet: 0,
    meetPlayed: false,
    reset
  });
  let progress = {}, stats = emptyProgress();
  // Keep the existing v1 rows and review schedule. A lit window counts for
  // awards even if a later review lowers its current level.
  const litOnce = new Set();
  let lastSave = null;
  function rememberLights(p, previous) {
    const lowered = new Set(Array.isArray(previous) ? previous : []);
    for (const id of termIds) {
      if (p[id] && (p[id][0] >= 3 || lowered.has(id))) litOnce.add(id);
    }
  }
  function snapshot() {
    const A = termIds.filter(id => litOnce.has(id) && progress[id]?.[0] < 3);
    return A.length ? { P: progress, M: stats, A } : { P: progress, M: stats };
  }
  const practiceCounts = new Map();
  const storageNotice = $('#storage');

  function warnStorage(message) {
    storageNotice.hidden = !message;
    setMessage(storageNotice, message);
  }
  const mergeProgress = (p, m) => {
    const r = Math.max(stats.reset || 0, m?.reset || 0);
    for (const id in p || {}) {
      if (terms[id] && Array.isArray(p[id]) && (!progress[id] || p[id][2] > progress[id][2])) {
        progress[id] = [ ...p[id] ];
      }
    }
    for (const id in progress) {
      if (progress[id][2] < r) {
        delete progress[id];
      }
    }
    if (m) {
      stats.days = [ ...new Set([ ...stats.days, ...m.days || [] ]) ].sort().slice(-60);
      for (const k in m.duels || {}) {
        stats.duels[k] = Math.max(stats.duels[k] || 0, m.duels[k]);
      }
      stats.meet = Math.max(stats.meet || 0, m.meet || 0);
      stats.meetPlayed = stats.meetPlayed || m.meetPlayed === true || stats.meet > 0;
    }
    stats.reset = r;
  };

  function readProgress(o) {
    if (!o || typeof o.P !== 'object' || !o.P || !o.M || !Array.isArray(o.M.days)) {
      throw Error('progress');
    }
    const p = {}, m = emptyProgress([ 5, 8, 12 ].includes(o.M.tempo) ? o.M.tempo : 5);
    for (const id of termIds) {
      const row = o.P[id];
      if (!Array.isArray(row) || row.length !== 4 || !row.every(Number.isFinite)) {
        continue;
      }
      if (!Number.isInteger(row[0]) || row[0] < 1 || row[0] > 8 || Math.abs(row[1]) > 8640000000000000) {
        continue;
      }
      p[id] = row.slice();
    }
    m.days = o.M.days.filter(d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d));
    m.reset = Number.isFinite(o.M.reset) ? Math.max(0, o.M.reset) : 0;
    for (const d of DUELS) {
      const score = o.M.duels?.[d.id];
      if (Number.isInteger(score) && score >= 0 && score <= 4) {
        m.duels[d.id] = score;
      }
    }
    m.meet = Number.isInteger(o.M.meet) ? Math.max(0, Math.min(10, o.M.meet)) : 0;
    m.meetPlayed = o.M.meetPlayed === true || m.meet > 0;
    return {
      p,
      m
    };
  }
  // Loading, changing language and viewing awards never rewrite a save.
  // Reconcile another tab's answers before writing our own.
  function syncProgress(keepTempo = false) {
    const raw = localStorage.getItem(storageKey);
    if (raw === lastSave) return false;
    const data = raw && JSON.parse(raw);
    const {p, m} = raw ? readProgress(data) : {p: {}, m: emptyProgress()};
    if (!raw || m.reset !== stats.reset) {
      progress = {};
      stats = emptyProgress(m.tempo);
      litOnce.clear();
      practiceCounts.clear();
    }
    if (!keepTempo) stats.tempo = m.tempo;
    mergeProgress(p, m);
    rememberLights(p, data?.A);
    for (const id of litOnce) if (!progress[id]) litOnce.delete(id);
    lastSave = raw;
    return true;
  }
  try {
    syncProgress();
  } catch {
    warnStorage('loadError');
  }

  function saveProgress(mode) {
    try {
      if (mode !== 'reset' && mode !== 'restore') syncProgress(mode === 'tempo');
      const raw = JSON.stringify(snapshot());
      localStorage.setItem(storageKey, raw);
      lastSave = raw;
      warnStorage('');
      return true;
    } catch {
      warnStorage('saveError');
      return false;
    }
  }
  const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => dayKey(new Date);
  const reviewTime = n => {
    if (!n) {
      return Date.now();
    }
    const d = new Date();
    d.setDate(d.getDate() + n);
    d.setHours(4, 0, 0, 0);
    return +d;
  };
  const level = id => progress[id]?.[0] || 0, isDue = id => level(id) > 0 && progress[id][1] <= Date.now();
  const lightLevel = l => l < 1 ? 0 : l < 3 ? 1 : l < 4 ? 2 : l < 6 ? 3 : 4;
  const grade = (id, ok) => {
    const p = progress[id] || [ 1, 0, 0, 0 ];
    let l = p[0] || 1;
    if (ok === 1) {
      l = Math.min(8, l + 1);
    } else if (!ok) {
      l = l <= 3 ? 1 : l - 2;
      p[3]++;
    }
    progress[id] = [ l, ok ? reviewTime(ok === 1 ? reviewDays[l] : l > 2 ? 1 : 0) : Date.now(), Date.now(), p[3] ];
    if (l >= 3) litOnce.add(id);
    const d = today();
    if (!stats.days.includes(d)) {
      stats.days.push(d);
    }
    saveProgress();
  };
  const streak = () => {
    let n = 0;
    const d = new Date();
    if (!stats.days.includes(today())) {
      d.setDate(d.getDate() - 1);
    }
    for (;;) {
      const k = dayKey(d);
      if (!stats.days.includes(k)) {
        return n;
      }
      n++;
      d.setDate(d.getDate() - 1);
    }
  };

  const props = {
    cap: '<path d="M-15-14v12q15 9 30 0v-12z" fill="#0d4655"/><path d="M-28-18 0-31 28-18 0-5z" fill="#2b0f1d"/><path d="M0-18 21-14v13" fill="none" stroke="#ffe27a" stroke-width="3"/>',
    key: '<circle cx="-13" cy="-15" r="10" fill="none" stroke="#ffe27a" stroke-width="7"/><path d="M-3-15h30M16-15v11M25-15v8" stroke="#ffe27a" stroke-width="7" fill="none"/>',
    lamp: '<path d="M-11-34h22l5 8h-32z" fill="#2b0f1d"/><path d="M-12-26h24v20h-24z" fill="#ffe27a"/><path d="M4-26h8v20h-8z" fill="#f0b94a"/><path d="M-15-6h30v6h-30z" fill="#2b0f1d"/><path d="M-9-34q9-14 18 0" fill="none" stroke="#2b0f1d" stroke-width="3"/>',
    mail: '<path d="M-25-31h50v31h-50z" fill="#fff5e6"/><path d="M-25-31 0-11 25-31" fill="none" stroke="#c9a987" stroke-width="3"/><circle cy="-10" r="6" fill="#8d2f4b"/>',
    poison: '<path d="M-6-38h12v10l10 9v19h-32v-19l10-9z" fill="#2f7f6d"/><path d="M6-28l10 9v19h-8v-20z" fill="#1f5b4d"/><path d="M-8-43h16v7h-16z" fill="#c98a3c"/><path d="M-12-17h22v13h-22z" fill="#fff5e6"/><circle cx="-1" cy="-12" r="4" fill="#2b0f1d"/><path d="M-4-7h6v3h-6z" fill="#2b0f1d"/>',
    diary: '<path d="M-19-36h36q4 0 4 4v32h-40z" fill="#8d2f4b"/><path d="M-19-36h7v36h-7z" fill="#5a1a30"/><path d="M8-22h15v10h-15z" fill="#ffe27a"/><circle cx="15" cy="-17" r="2" fill="#2b0f1d"/>',
    crate: '<path d="M-23-33h46v33h-46z" fill="#e2a657"/><path d="M12-33h11v33h-11z" fill="#c2843a"/><path d="M-23-22h46M-23-11h46M-19-33v33M19-33v33" stroke="#7a4a1d" stroke-width="2.5"/>',
    case: '<path d="M-9-31v-7h18v7" fill="none" stroke="#2b0f1d" stroke-width="4"/><path d="M-26-31h52v31h-52z" fill="#a3512f"/><path d="M14-31h12v31h-12z" fill="#7d3a1f"/><path d="M-17-31v31M17-31v31" stroke="#ffe27a" stroke-width="4"/>',
    mask: '<path d="M-29-27q14-8 29 1 15-9 29-1 0 25-17 25-9 0-12-9-3 9-12 9-17 0-17-25z" fill="#ffe27a"/><path d="M-19-18q7-6 13 1-6 7-13-1zM19-18q-7-6-13 1 6 7 13-1z" fill="#2b0f1d"/>',
    button: '<path d="M-23-12h46v12h-46z" fill="#2b0f1d"/><path d="M-16-14q0-15 16-15t16 15z" fill="#e2523c"/><path d="M-16-14h32v4h-32z" fill="#a83322"/>',
    seal: '<path d="M-20-40h36v40h-36z" fill="#fff5e6"/><path d="M-13-32h22M-13-25h22M-13-18h13" stroke="#c9a987" stroke-width="3"/><circle cx="11" cy="-9" r="8" fill="#e2523c"/><path d="M6-3l-2 11 7-4 7 4-2-11z" fill="#a83322"/>'
  };
  const elemir = (prop, mood) => `<g><path d="M52 200q-2-66 22-76l26-9 26 9q26 10 24 76z" fill="#2b0f1d"/><path d="M118 118l8 6q26 10 24 76h-16z" fill="#160610"/>\n<path d="M86 116l14 44 15-44z" fill="#fff5e6"/><path d="M100 127l-15-8v17zM100 127l15-8v17z" fill="#e2523c"/><circle cx="100" cy="127" r="4" fill="#a83322"/><circle cx="100" cy="148" r="2.2" fill="#2b0f1d"/>\n<path d="M89 100h22v16q-11 9-22 0z" fill="#d99b78"/><circle cx="66" cy="70" r="8" fill="#e5ae89"/><circle cx="134" cy="70" r="8" fill="#d99b78"/>\n<path d="M68 58q0-34 32-34t32 34v18q0 34-32 34t-32-34z" fill="#f6c9a4"/><path d="M118 29q14 9 14 29v18q0 27-20 33 12-14 12-36z" fill="#e5ae89"/>\n<path d="M66 60q-4-42 36-42 36 0 32 42-5-22-20-26-24 6-40-3-5 8-8 29z" fill="#2b0f1d"/><path d="M80 25q16-5 30 0" stroke="#5d2b42" stroke-width="3" fill="none"/>\n<circle cx="69" cy="52" r="4" fill="#ffe27a"/><path d="M66.500 52h5" stroke="#2b0f1d" stroke-width="1.500"/>\n${mood === 'bad' ? '<path d="M78 52q8-9 16-3M108 49q8-6 16 3" stroke="#2b0f1d" stroke-width="4" fill="none" stroke-linecap="round"/>' : '<path d="M79 56q7-5 14-1M108 55q7-4 14 1" stroke="#2b0f1d" stroke-width="4" fill="none" stroke-linecap="round"/>'}\n${mood === 'ok' ? '<path d="M81 69q5-6 11 0" stroke="#2b0f1d" stroke-width="3.500" fill="none" stroke-linecap="round"/>' : '<circle cx="86" cy="67" r="3.800" fill="#2b0f1d"/>'}\n<circle cx="114" cy="67" r="10.500" fill="#fff5e655" stroke="#ffe27a" stroke-width="3"/><circle cx="113" cy="67" r="3.800" fill="#2b0f1d"/><path d="M124 71q8 24-4 50" stroke="#ffe27a" stroke-width="1.800" fill="none"/>\n<path d="M99 70q-7 12 2 13" stroke="#c98563" stroke-width="3" fill="none" stroke-linecap="round"/>\n${mood === 'bad' ? '<ellipse cx="100" cy="99" rx="5" ry="5" fill="#8d2f4b"/>' : '<path d="M91 97q9 7 18 0" stroke="#8d2f4b" stroke-width="3" fill="none" stroke-linecap="round"/>'}\n<path d="M100 87q-9-4-15 3-5 5-10 1 4 10 14 7 8-2 11-7 3 5 11 7 10 3 14-7-5 4-10-1-6-7-15-3z" fill="#2b0f1d"/>\n<path d="M60 134q-22 4-28 22" stroke="#2b0f1d" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M60 134q-14 3-21 11" stroke="#4a2234" stroke-width="3" fill="none"/>\n<circle cx="32" cy="152" r="9" fill="#fff5e6"/><ellipse cx="32" cy="139" rx="38" ry="6.500" fill="#c9b9a0"/><ellipse cx="32" cy="136" rx="38" ry="6" fill="#fff5e6"/><g transform="translate(32 137)">${props[prop] || ''}</g></g>`;
  const stage = (f, mood, sm) => `<div class="stage${sm ? ' sm' : ''}" style="background:${f.color}"><u>${f.n}. ${f.name}</u><svg viewBox="-10 10 170 ${sm ? 146 : 182}" aria-hidden="true">${elemir(f.prop, mood)}</svg></div>`;
  $('#who').innerHTML = elemir('mail');
  const awards = window.HotelAwards && HOTEL.awards && window.HotelAwards({
    view, show, elemir, litOnce, escapeHtml,
    context: () => ({ language, pack, terms, FLOORS }),
    active: () => screenState
  });

  const nextFresh = (floor, n) => (floor ? floor.ids : termIds).filter(id => !level(id)).slice(0, n);
  const windowsLit = n => tr('lit', { n, total: termIds.length });
  const roundSize = (due, fresh) => [
    due && tr('review', { n: Math.min(12, due) }),
    fresh && tr('newTerms', { n: Math.min(due > 14 ? 3 : stats.tempo, fresh) })
  ].filter(Boolean).join(', ');

  function home() {
    speech.stop();
    view.hidden = true;
    view.innerHTML = '';
    document.body.style.overflow = '';
    round = null;
    screenState = null;
    $('#home').inert = false;
    $('#toast').inert = false;
    renderHome();
  }

  function renderHome() {
    $('#house').innerHTML = '<svg class="roof" viewBox="0 0 400 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 44V32h60V20h70V8h140v12h70v12h60v12z" fill="#d95f45"/><path d="M12 32h48v-4H12zM72 20h58v-4H72zM142 8h116V4H142zM270 20h58v-4h-58zM340 32h48v-4h-48z" fill="#ffe27a"/></svg>' + [ ...FLOORS ].reverse().map(f => {
      const n = f.ids.filter(i => level(i) > 2).length;
      return `<button class="floor" data-floor="${f.n}" aria-label="${tr('floorLabel', {floor: f.n, title: f.title, lit: n, total: f.ids.length})}"><b><i>${f.n}</i>${f.name}</b><span class="wins">${f.ids.map(i => `<span class="w l${lightLevel(level(i))}"></span>`).join('')}</span></button>`;
    }).join('') + `<svg class="ground" viewBox="0 0 400 112" aria-hidden="true"><path d="M0 0h400v112H0z" fill="#f0785a"/><path d="M388 0h12v112h-12z" fill="#0000000f"/><path d="M24 24h58v56H24zM318 24h58v56h-58z" fill="#5a2036"/><path d="M24 24h58v10H24zM318 24h58v10h-58z" fill="#0003"/><path d="M53 24v56M347 24v56" stroke="#d95f45" stroke-width="4"/><path d="M160 26h80v86h-80z" fill="#ffe27a"/><path d="M220 26h20v86h-20z" fill="#f5c95c"/><path d="M200 26v86" stroke="#d95f45" stroke-width="4"/><circle cx="193" cy="74" r="3" fill="#2b0f1d"/><circle cx="207" cy="74" r="3" fill="#2b0f1d"/><path d="M142 8h116l12 24H130z" fill="#fff5e6"/><path d="M165 8h23l-3 24h-28zM212 8h23l8 24h-28z" fill="#8d2f4b"/><path d="M130 32h140v5H130z" fill="#2b0f1d"/><g transform="translate(236 12) scale(.56)">${elemir('key')}</g><path d="M0 108h400v4H0z" fill="#2b0f1d"/></svg>`;
    const due = termIds.filter(isDue).length;
    const fresh = nextFresh(null, stats.tempo).length;
    const on = termIds.filter(i => level(i) > 2).length;
    const days = streak(), any = Object.keys(progress).length;
    $('.sub').textContent = any
      ? windowsLit(on) + (days > 1 ? ' ' + tr('streak', { n: days }) : '')
      : tr('subtitle');
    const go = !any ? tr('enter') : due || fresh ? tr('start') : tr('done');
    const note = !any ? tr('first') + ' · ' + tr('newTerms', { n: fresh })
      : due || fresh ? roundSize(due, fresh) : tr('duelPractice');
    $('#go').innerHTML = `${go}<small>${note}</small>`;
    $('#tempo').innerHTML = [ 5, 8, 12 ].map(n =>
      `<button data-tempo="${n}" aria-pressed="${n === stats.tempo}">${n}</button>`
    ).join('');
    const perfect = Object.values(stats.duels).filter(score => score === 4).length;
    $('#m1').textContent = perfect ? tr('perfect', { n: perfect, total: DUELS.length }) : tr('pairs', { n: DUELS.length });
    $('#m2').textContent = stats.meetPlayed ? tr('best', { n: stats.meet }) : tr('ten');
    $('#m3').textContent = tr('dictate');
    if (awards && $('#award-entry')) $('#award-entry').innerHTML = awards.entry();
    $('#reset').innerHTML = any || stats.meetPlayed || Object.keys(stats.duels).length
      ? `<button data-reset="1">${tr('reset')}</button>` : '';
    showDictionary();
  }

  function termDetails(t) {
    const related = t.x.map(i => shortName(terms[i])).join(', ');
    return `<details class="t" data-term="${t.id}">
      <summary><span class="w l${lightLevel(level(t.id))}"></span><b lang="en">${t.en}</b>${localLabel(t.label)}${say(t,'en',t.en)}</summary>
      <dl>
        <div><dt>${tr('image')}</dt><dd>${t.s}${say(t,'s',tr('image'))}</dd></div>
        <div><dt>${tr('definition')}</dt><dd>${t.d}${say(t,'d',tr('definition'))}</dd></div>
        <div><dt>${tr('case')}</dt><dd>${t.c}${say(t,'c',tr('case'))}</dd></div>
        <div><dt>${tr('sentence')}</dt><dd>${t.u}${say(t,'u',tr('sentence'))}</dd></div>
        ${related ? `<div><dt>${tr('similar')}</dt><dd lang="en">${related}</dd></div>` : ''}
      </dl></details>`;
  }

  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/ς/g, 'σ').replace(/œ/g, 'oe')
    .replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/đ/g, 'd').replace(/ħ/g, 'h')
    .replace(/[’‘ʼ]/g, "'").replace(/[-‑–\s]+/g, ' ').trim();

  const index = termIds.map(id => {
    const texts = Object.values(languages).map(lang => lang.terms[id]);
    const names = [HOTEL.terms[id].en, ...texts.map(t => t.label).filter(Boolean)];
    return {
      id,
      names: names.map(normalize),
      abbreviations: new Set(names.join(' ').match(/\p{Lu}{2,}/gu)),
      aliases: Object.values(languages).map(l => normalize(l.aliases[id] || '')),
      definitions: texts.map(t => normalize(t.d)),
      examples: texts.map(t => normalize([t.c, t.u, t.s].join(' ')))
    };
  });

  function showDictionary() {
    const q = normalize($('#q').value);
    if (q) {
      const acronym = ['ai', 'ia', 'ki', 'mi', 'si', 'τν', 'ии', 'ui', 'di', 'is', 'ti', 'ml', 'api', 'llm', 'rag', 'dp', 'mcp', 'a2a'].includes(q);
      const word = acronym && new RegExp(`(?:^|[^\\p{L}\\p{N}])${q}(?![\\p{L}\\p{N}])`, 'u');
      const contains = s => word ? word.test(s) : s.includes(q);
      const score = row => {
        if (row.names.includes(q)) return 5;
        if (acronym && q.length === 2) {
          if (row.id === q || row.abbreviations.has(q.toUpperCase())) return 4;
          return row.aliases.some(contains) ? 3 : 0;
        }
        if (row.names.some(contains)) return 4;
        if (row.aliases.some(contains)) return 3;
        if (row.definitions.some(contains)) return 2;
        return row.examples.some(contains) ? 1 : 0;
      };
      const matches = index.map(row => ({ id: row.id, n: score(row) })).filter(r => r.n).sort((a, b) => b.n - a.n);
      $('#list').innerHTML = matches.length
        ? matches.map(row => termDetails(terms[row.id])).join('')
        : `<p>${tr('noResult')}</p>`;
    } else {
      $('#list').innerHTML = FLOORS.map(f => `<details class="fl" data-group="${f.n}">
        <summary>${f.n}. ${f.sec}<span>${tr('terms', { n: f.ids.length })}</span></summary>
        ${f.ids.map(i => termDetails(terms[i])).join('')}</details>`).join('');
    }
  }

  $('#q').addEventListener('input', showDictionary);


  let round = null, screenState = null;

  function changeLanguage(code) {
    if (!supported(code) || language === code) return;
    speech.stop();
    translating = true;
    const modal = !view.hidden;
    const open = [...document.querySelectorAll('details[open]')].map(el => [
      el.closest('#view') ? view : $('#home'),
      el.dataset.term ? `[data-term="${el.dataset.term}"]` : `[data-group="${el.dataset.group}"]`
    ]);
    const scroll = view.querySelector('.body')?.scrollTop || 0;
    const confirm = Boolean($('[data-wipe]'));
    if (screenState?.k === 'def' && $('#ans')) screenState.text = $('#ans').value;
    selectLanguage(code);
    rememberLanguage();
    syncLink();
    localizePage();
    renderHome();
    if (confirm) confirmReset();
    if (modal) {
      if (round) step();
      else {
        switch (screenState?.k) {
          case 'floor': floor(screenState.n); break;
          case 'end': showResult(); break;
          case 'awards': awards.render(); break;
          case 'duels': duels(); break;
          case 'duel': duelStep(); break;
          case 'meet': meetStep(); break;
          case 'def': showDefence(); break;
        }
      }
    }
    for (const [parent, selector] of open) {
      const row = parent.querySelector(selector);
      if (row) row.open = true;
    }
    translating = false;
    if (modal) view.querySelector('.body').scrollTop = scroll;
    (modal ? view : $('#home')).querySelector('[data-language]').focus({ preventScroll: true });
  }
  document.addEventListener('change', e => {
    if (e.target.matches('[data-language]')) changeLanguage(e.target.value);
  });

  function confirmReset() {
    $('#reset').innerHTML = `${tr('confirmReset')} <button data-wipe="1">${tr('yesReset')}</button> <button data-keep="1">${tr('keep')}</button>`;
  }


  const closeButton = () => `<button data-home="1" aria-label="${tr('close')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg></button>`;
  const close = () => history.state?.v ? history.back() : leave();
  let returnTo = '#go';

  function leave() {
    const ended = screenState?.k === 'end';
    home();
    if (ended) {
      scrollTo(0, 0);
    }
    $(ended ? '#go' : returnTo)?.focus({
      preventScroll: true
    });
  }
  addEventListener('popstate', () => {
    syncLink();
    if (!view.hidden) {
      leave();
    }
  });

  function narrate() {
    if (translating) return;
    const v = screenState;
    if (round) {
      const s = round.q[round.i];
      if (!s) return;
      const id = 'terms.' + s.id + '.';
      if (s.k === 'm') return speech.auto(s.open ? id+'en '+id+'d '+id+'u' : id+'s', true);
      if (s.k === 's' || s.k === 'c') {
        if (s.a == null) return speech.auto(id+s.k+(needsContext(s) ? ' '+id+'d' : ''));
        const correct = s.a === s.id;
        return speech.auto(id+'en '+id+'d'+(correct?' '+id+'u':''), !correct && round.misses[s.id]===1);
      }
      return speech.auto(s.open ? id+'en '+id+'d '+id+'u' : id+(s.k==='r'?'c':'en'));
    }
    if (!v) return;
    if (v.k==='duel' && v.n<4) {
      const d=DUELS[v.i], i=v.q[v.n], id='duels.'+d.id+'.';
      speech.auto(v.a==null ? id+'q.'+i : id+(d.q[i][1]?'b':'a')+' '+id+'rule');
    }
    if (v.k==='meet' && v.n<10) {
      const i=v.q[v.n], id='meeting.'+i+'.';
      speech.auto(v.a==null ? id+'claim' : (MEETING[i][1]?'ui.isTrue ':'ui.isFalse ')+id+'explanation',true);
    }
    if (v.k==='floor') speech.auto('floors.'+v.n+'.title floors.'+v.n+'.intro');
    if (v.k==='duels') speech.auto('ui.which ui.choosePair');
    if (v.k==='def') speech.auto('terms.'+v.id+(v.open?'.d terms.'+v.id+'.u':'.en'));
  }

  function show(head, body, act) {
    speech.stop();
    if (view.hidden) {
      const d = document.activeElement?.dataset;
      returnTo = d?.floor ? `[data-floor="${d.floor}"]` : d?.go ? `[data-go="${d.go}"]` :
        d?.awards ? `[data-awards="${d.awards}"]` : '#go';
      try {
        history.pushState({ v: 1 }, '');
      } catch {}
    }
    $('#home').inert = true;
    $('#toast').inert = true;
    view.hidden = false;
    document.body.style.overflow = 'hidden';
    const notice = storageNotice.hidden ? '' : `<p class="save-warning" role="alert">${escapeHtml(storageNotice.textContent)}</p>`;
    view.innerHTML = `<div class="bar">${closeButton()}${head}${languageMenu()}</div><div class="body">${notice}${body}</div><div class="act">${act ? `<div>${act}</div>` : ''}</div>`;
    narrate();
    const title = view.querySelector('.ti,.bar span');
    if (title) {
      title.id = 'view-title';
      view.setAttribute('aria-labelledby', 'view-title');
    }
    view.focus({
      preventScroll: true
    });
    const feedback = view.querySelector('.fb'), panel = view.querySelector('.body');
    if (feedback && panel.scrollHeight > panel.clientHeight) {
      const box = panel.getBoundingClientRect(), fb = feedback.getBoundingClientRect();
      if (fb.bottom > box.bottom) {
        panel.scrollTop = Math.min(fb.top - box.top - 12, fb.bottom - box.bottom + 12);
      }
    }
  }
  const progressBar = (i, n) => `<div class="prog"><i style="width:${100 * i / n}%"></i></div><span>${i} / ${n}</span>`;
  const actionButton = (k, t, c = '') => `<button class="cta ${c}" data-k="${k}">${t}</button>`;
  const questionType = id => {
    const l = level(id);
    return l < 2 ? 's' : l < 3 ? 'c' : l === 3 ? 'r' : l % 2 ? 'r' : 'x';
  };

  // A rival can fit one particular vignette while being useful in the reverse
  // direction or in the later, more specific workplace case.
  const sceneConflicts = {
    hall: ['misinfo'], invt: ['shadow'], rai: ['gov', 'audit'],
    dpi: ['jail'], jail: ['dpi', 'pi'], zpi: ['exfil', 'sid'],
    uce: ['toolm'], distat: ['dist', 'theft'], coder: ['tool'],
    browser: ['hitl'], ml: ['train']
  };
  const caseConflicts = { rai: ['gov', 'audit', 'impact', 'high'], uce: ['toolm', 'ioh'] };
  // The framed code and the rival hotel alone don't establish responsibility or abuse.
  const needsContext = s => s.k === 's' && (s.id === 'rai' || s.id === 'distat');

  function options(id, kind) {
    const omit = (kind === 's' ? sceneConflicts : caseConflicts)[id] || [];
    const t = terms[id], bad = o => o === id || t.n.includes(o) || terms[o].n.includes(id) || omit.includes(o);
    const near = shuffle(t.x.filter(o => !bad(o))), same = shuffle(t.f.ids.filter(o => !bad(o) && !near.includes(o))), any = shuffle(termIds.filter(o => !bad(o) && terms[o].f !== t.f));
    return shuffle([ id, ...[ ...near.slice(0, 2), ...same, ...any ].slice(0, 3) ]);
  }

  function start(floor) {
    const keysBefore = awards?.earned();
    let due = termIds.filter(isDue);
    if (floor) {
      due = due.filter(i => terms[i].f === floor);
    }
    due.sort((a, b) => progress[a][1] - progress[b][1]);
    const fresh = nextFresh(floor, due.length > 14 ? 3 : stats.tempo);
    due = shuffle(due.slice(0, 12));
    if (!due.length && !fresh.length) {
      if (floor) {
        const w = shuffle(floor.ids).sort((a, b) => level(a) - level(b) || (practiceCounts.get(a) || 0) - (practiceCounts.get(b) || 0)).slice(0, 8);
        for (const id of w) {
          practiceCounts.set(id, (practiceCounts.get(id) || 0) + 1);
        }
        round = {
          misses: {},
          deferred: [],
          q: shuffle(w).map(id => ({
            id,
            k: 'c'
          })),
          i: 0,
          bad: [],
          before: termIds.filter(i => level(i) > 2).length,
          free: 1
        };
        return step();
      }
      return duels();
    }
    const q = [];
    due.splice(0, 2).forEach(id => q.push({
      id,
      k: questionType(id)
    }));
    fresh.forEach((id, i) => {
      q.push({
        id,
        k: 'm'
      });
      if (i) {
        q.push({
          id: fresh[i - 1],
          k: 's'
        });
      }
    });
    if (fresh.length) {
      q.push({
        id: fresh.at(-1),
        k: 's'
      });
    }
    const cs = shuffle(fresh.slice(0, -1));
    if (fresh.length) {
      cs.push(fresh.at(-1));
    }
    while (cs.length || due.length) {
      if (cs.length) {
        q.push({
          id: cs.shift(),
          k: 'c'
        });
      }
      if (due.length) {
        const id = due.shift();
        q.push({
          id,
          k: questionType(id)
        });
      }
    }
    round = {
      q,
      i: 0,
      bad: [],
      misses: {},
      deferred: [],
      first: !Object.keys(progress).length, keysBefore,
      before: termIds.filter(i => level(i) > 2).length
    };
    step();
  }
  const usage = t => `<p class="use"><b>${tr('usage')}</b>${t.u}${say(t,'u',tr('usage'))}</p>`;
  const termInfo = t => `${termHeading(t)}<p>${t.d}${say(t,'d',tr('definition'))}</p>${usage(t)}`;

  function step() {
    const s = round.q[round.i];
    if (!s) return finish();
    const t = terms[s.id], f = t.f, h = progressBar(round.i, round.q.length);
    if (s.k === 'm') {
      if (s.open) {
        return show(h, stage(f, 'ok', 1) +
          `<div class="pad pop">${termInfo(t)}<p class="kind">${tr('picture')} ${t.s}${say(t,'s',tr('image'))}</p></div>`,
          actionButton('next', tr('gotIt'), 'dark'));
      }
      const hint = round.first && round.i === 0 ? `<p class="hint">${tr('hint')}${voice('ui.hint')}</p>` : '';
      return show(h, stage(f) +
        `<div class="pad">${hint}<p class="kind">${tr('new')}</p><p class="say">${t.s}${say(t,'s',tr('image'))}</p></div>`,
        actionButton('open', tr('reveal')));
    }
    if (s.k === 's' || s.k === 'c') {
      s.o ??= options(s.id, s.k);
      const done = s.a != null, ok = s.a === s.id;
      const choices = s.o.map(i => {
        const state = !done ? '' : i === s.id ? 'ok' : i === s.a ? 'no' : 'dim';
        return `<div class="choice"><button data-opt="${i}" ${done ? 'disabled' : ''} class="${state}"><b lang="en">${terms[i].en}</b>${localLabel(terms[i].label)}</button>${say(terms[i],'en',terms[i].en)}</div>`;
      }).join('');
      const feedback = done ? `<div class="fb pop">
        <h3>${ok ? tr('right') : tr('answer', { term: shortName(t) })}</h3>
        <p>${t.d}${say(t,'d',tr('definition'))}</p>
        ${ok ? usage(t) : `<div class="diff"><p><strong lang="en">${shortName(terms[s.a])}</strong></p><p>${terms[s.a].d}${say(terms[s.a],'d',terms[s.a].en)}</p></div>`}
      </div>` : '';
      const deferred = done && round.deferred.includes(s.id) ? `<p class="defer">${tr('defer')}</p>` : '';
      const scene = s.k === 's';
      show(h, stage(f, done ? ok ? 'ok' : 'bad' : '', 1) +
        `<div class="pad">
          <p class="kind">${tr(scene ? 'sceneQuestion' : 'caseQuestion')}</p>
          <p class="say">${scene ? t.s : t.c}${say(t,scene?'s':'c')}</p>
          ${!done && needsContext(s) ? `<p>${t.d}${say(t,'d',tr('definition'))}</p>` : ''}
          ${feedback}${deferred}<div class="opts">${choices}</div>
        </div>`, done ? actionButton('next', tr('next'), 'dark') : '');
      return;
    }
    const q = s.k === 'r'
      ? `<p class="kind">${tr('noHint')}${voice('ui.noHint')}</p><p class="say">${t.c}${say(t,'c',tr('case'))}</p>`
      : `<p class="kind">${tr('explain')}${voice('ui.explain')}</p><h3 class="term" lang="en">${t.en}${say(t,'en',t.en)}</h3>`;
    if (!s.open) return show(h, stage(f) + `<div class="pad">${q}</div>`, actionButton('open', tr('showAnswer')));
    show(h, stage(f, 'ok', 1) +
      `<div class="pad pop">${s.k === 'r' ? `<p>${t.c}${say(t,'c',tr('case'))}</p>` : ''}${termInfo(t)}<p class="kind">${tr('image')}: ${t.s}${say(t,'s',tr('image'))}</p></div>`,
      actionButton('g0', tr('unknown'), 'g g0') + actionButton('g5', tr('almost'), 'g g1') + actionButton('g1', tr('known'), 'g'));
  }


  function recordAnswer(ok) {
    const s = round.q[round.i], id = s.id;
    if (!round.free) {
      grade(id, ok);
    }
    if (ok) {
      return;
    }
    if (!round.bad.includes(id)) {
      round.bad.push(id);
    }
    round.misses[id] = (round.misses[id] || 0) + 1;
    if (round.misses[id] >= 2) {
      round.deferred.push(id);
      round.q = round.q.filter((entry, j) => j <= round.i || entry.id !== id);
      return;
    }
    const k = round.free || s.k === 'c' ? 'c' : questionType(id);
    round.q.splice(Math.min(round.i + 4, round.q.length), 0, {
      id,
      k
    });
  }

  function reviewPlan(free) {
    if (free) return tr('practiceSchedule');
    const due = termIds.filter(isDue).length;
    if (due) return tr('due', { count: tr('terms', { n: due }) });
    const next = Math.min(...termIds.filter(level).map(id => progress[id][1]));
    if (!Number.isFinite(next)) return '';
    const date = new Date(next), tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const day = dayKey(date) === dayKey(tomorrow) ? tr('tomorrow') : dayKey(date) === today()
      ? tr('today') : tr('date', { date: date.toLocaleDateString(pack.locale) });
    const time = date.toLocaleTimeString(pack.locale, { hour: '2-digit', minute: '2-digit' });
    return tr('plan', { day, time });
  }

  function finish() {
    const on = termIds.filter(i => level(i) > 2).length;
    screenState = {
      k: 'end', on, gain: on - round.before, left: termIds.filter(i => !level(i)).length,
      bad: round.bad, free: round.free, floor: terms[round.q[0].id].f.n,
      keysBefore: round.keysBefore
    };
    round = null;
    showResult();
  }

  function showResult() {
    const { on, gain, left, bad, free, floor } = screenState;
    const caption = gain > 0 ? tr('gain', { n: gain }) : tr('lights', { n: on });
    const more = left ? tr('remaining', { count: tr('terms', { n: left }) }) : tr('allSeen');
    const again = !free && (left || termIds.some(isDue));
    show(heading('end'), stage(FLOORS[floor - 1], 'ok') +
      `<div class="pad"><div><p class="big">${gain > 0 ? '+' + gain : on}</p><p class="say">${caption}</p></div>
        ${awards?.result(screenState.keysBefore) || ''}
        <p>${gain > 0 ? windowsLit(on) + ' ' : ''}${more}</p><p>${reviewPlan(free)}</p>
        ${bad.length ? `<div><p class="kind">${tr('tricky')}</p>${bad.map(i => termDetails(terms[i])).join('')}</div>` : ''}
      </div>`, actionButton('home', tr('home'), 'dark') + (again ? actionButton('again', tr('again')) : ''));
  }

  const heading = (key, args) => `<span class="ti">${tr(key, args)}</span>`;
  function floor(n) {
    const f = FLOORS[n - 1];
    screenState = { k: 'floor', n };
    const nw = f.ids.filter(i => !level(i)).length, du = f.ids.filter(isDue).length;
    show(heading('floor', { floor: n }), stage(f) +
      `<div class="pad"><div><h2 style="font-size:34px">${f.title}${voice('floors.'+n+'.title')}</h2><p class="topic">${f.sec}${voice('floors.'+n+'.sec')}</p></div>
        <p>${f.intro}${voice('floors.'+n+'.intro')}</p><div>${f.ids.map(i => termDetails(terms[i])).join('')}</div></div>`,
      `<button class="cta" data-start="${n}">${tr(nw || du ? 'here' : 'practise')}<small>${nw || du ? roundSize(du, nw) : tr('cases')}</small></button>`);
  }

  function duels() {
    screenState = { k: 'duels' };
    const rows = DUELS.map((d, i) => {
      const score = stats.duels[d.id];
      return `<button data-duel="${i}">${d.a} × ${d.b}<span>${score != null ? tr('score', { n: score }) : tr('fresh')}</span></button>`;
    }).join('');
    show(heading('duels'), `<div class="pad"><h2 style="font-size:32px">${tr('which')}${voice('ui.which')}</h2>
      <p>${tr('choosePair')}${voice('ui.choosePair')}</p><div class="rows">${rows}</div></div>`, '');
  }

  function duel(i) {
    screenState = { k: 'duel', i, q: shuffle([0, 1, 2, 3]), n: 0, ok: 0, a: null };
    duelStep();
  }

  function duelStep() {
    const v = screenState, d = DUELS[v.i];
    if (v.n > 3) {
      if (!v.finished) {
        v.finished = true;
        stats.duels[d.id] = Math.max(stats.duels[d.id] || 0, v.ok);
        saveProgress();
      }
      return show(heading('duels'),
        `<div class="pad"><p class="big">${v.ok} / 4</p><p class="kind" lang="en">${d.a} × ${d.b}</p><p class="say">${d.rule}${voice('duels.'+d.id+'.rule')}</p></div>`,
        actionButton('duels', tr('backPairs'), 'g1') + actionButton('nextduel', tr('nextPair')));
    }
    const [situation, correct] = d.q[v.q[v.n]], done = v.a != null;
    const names = [d.a, d.b];
    const buttons = names.map((x, k) => {
      const state = !done ? '' : k === correct ? 'ok' : k === v.a ? 'no' : 'dim';
      return `<div class="choice"><button data-side="${k}" ${done ? 'disabled' : ''} class="${state}"><b lang="en">${x}</b>${localLabel(d.labels?.[k])}</button>${voice('duels.'+d.id+'.'+(k?'b':'a'),x)}</div>`;
    }).join('');
    const message = v.a === correct ? tr('exact') : tr('better', { term: names[correct] });
    show(progressBar(v.n, 4), `<div class="pad" style="padding-top:28px">
      <p class="kind">${tr('pairQuestion')}</p><p class="say" style="min-height:4.2em">${situation}${voice('duels.'+d.id+'.q.'+v.q[v.n])}</p>
      <div class="opts two">${buttons}</div>
      ${done ? `<div class="fb pop"><h3>${message}</h3><p>${d.rule}${voice('duels.'+d.id+'.rule')}</p></div>` : ''}</div>`,
      done ? actionButton('dn', tr('next'), 'dark') : '');
  }

  function meeting() {
    screenState = { k: 'meet', q: shuffle(MEETING.map((_, i) => i)).slice(0, 10), n: 0, ok: 0, a: null };
    meetStep();
  }

  function meetStep() {
    const v = screenState;
    if (v.n > 9) {
      if (!v.finished) {
        v.finished = true;
        stats.meet = Math.max(stats.meet || 0, v.ok);
        stats.meetPlayed = true;
        saveProgress();
      }
      const note = tr(v.ok > 8 ? 'excellent' : v.ok > 5 ? 'good' : 'tryAgain');
      return show(heading('meeting'), stage(FLOORS[2], 'ok') +
        `<div class="pad"><p class="big">${v.ok} / 10</p><p class="say">${note}</p></div>`,
        actionButton('home', tr('home'), 'g1') + actionButton('meet', tr('anotherRound')));
    }
    const [statement, correct, explanation] = MEETING[v.q[v.n]], done = v.a != null;
    const buttons = [1, 0].map(k => {
      const state = !done ? '' : k === correct ? 'ok' : k === v.a ? 'no' : 'dim';
      return `<button data-meet="${k}" ${done ? 'disabled' : ''} class="${state}">${tr(k ? 'true' : 'false')}</button>`;
    }).join('');
    const message = tr(v.a === correct ? 'wellSpotted' : correct ? 'isTrue' : 'isFalse');
    show(progressBar(v.n, 10), `<div class="pad" style="padding-top:28px">
      <p class="kind">${tr('said')}</p><p class="say" style="min-height:4.2em">${tr('quote', { text: statement })}${voice('meeting.'+v.q[v.n]+'.claim')}</p>
      <div class="opts two">${buttons}</div>
      ${done ? `<div class="fb pop"><h3>${message}</h3><p>${explanation}${voice('meeting.'+v.q[v.n]+'.explanation')}</p></div>` : ''}</div>`,
      done ? actionButton('mn', tr('next'), 'dark') : '');
  }

  function defence() {
    const pool = termIds.filter(i => level(i) > 1);
    const p = (pool.length > 4 ? pool : FLOORS[0].ids).filter(i => i !== screenState?.id);
    screenState = { k: 'def', id: p[Math.random() * p.length | 0], text: '', open: false };
    showDefence();
  }

  function examPrompt(v) {
    const t = terms[v.id], name = t.label ? `${t.en} (${t.label})` : t.en;
    return [
      tr('promptStart'),
      `${tr('promptTerm')}: ${name}`,
      `${tr('promptDefinition')}: ${t.d}`,
      `${tr('promptExample')}: ${t.u}`,
      t.x.length && `${tr('promptMix')}: ${t.x.map(i => shortName(terms[i])).join(', ')}`,
      `${tr('promptMine')}: """${v.text}"""`,
      tr('promptEnd')
    ].filter(Boolean).join('\n');
  }

  function showDefence() {
    const v = screenState, t = terms[v.id], head = termHeading(t);
    if (!v.open) {
      show(heading('defence'), stage(t.f, '', 1) +
        `<div class="pad"><p class="kind">${tr('atMeeting')}${voice('ui.atMeeting')}</p>${head}
          <p class="kind" id="privacy-note">${tr('privacyNote')}${voice('ui.privacyNote')}</p>
          <textarea id="ans" aria-label="${tr('yourAnswer')}" aria-describedby="privacy-note" placeholder="${tr('placeholder')}" autocomplete="off" spellcheck="false"></textarea>
        </div>`, actionButton('defnew', tr('otherTerm'), 'g1') + actionButton('judge', tr('defend')));
      $('#ans').value = v.text;
      return;
    }
    const compare = t.x.map(i => `<p><strong lang="en">${shortName(terms[i])}:</strong> ${terms[i].d}${say(terms[i],'d',terms[i].en)}</p>`).join('');
    show(heading('defence'), stage(t.f, 'ok', 1) +
      `<div class="pad pop">${head}
        <div><p class="kind">${tr('yourAnswer')}</p><p>${escapeHtml(v.text)}</p></div>
        <div class="diff"><p class="kind">${tr('sample')}</p><p>${t.d}${say(t,'d',tr('definition'))}</p></div>
        ${usage(t)}
        ${compare ? `<div><p class="kind">${tr('difference')}</p>${compare}</div>` : ''}
        <div><p class="kind">${tr('copyInfo')}</p>
          <button class="cta dark" data-k="copy" style="margin-top:8px">${tr('copy')}</button>
          <p class="kind" role="status" id="copied" style="margin-top:8px"></p>
        </div><p class="kind">${tr('how')}</p>
      </div>`, actionButton('d0', tr('weak'), 'g g0') + actionButton('d5', tr('almost'), 'g g1') + actionButton('d1', tr('yes'), 'g'));
  }


  function judge() {
    const v = screenState;
    v.text = $('#ans').value.trim();
    if (!v.text) {
      return $('#ans').focus();
    }
    v.open = true;
    showDefence();
  }
  const rateDefence = ok => {
    if (level(screenState.id)) {
      grade(screenState.id, ok);
    }
    defence();
  };

  async function copyPrompt() {
    const m = $('#copied');
    try {
      await navigator.clipboard.writeText(examPrompt(screenState));
      m.textContent = tr('copied');
    } catch {
      m.textContent = tr('copyFailed');
    }
  }

  const actions = {
    open() {
      round.q[round.i].open = 1;
      step();
    },
    next() {
      round.i++;
      step();
    },
    g0() {
      recordAnswer(0);
      round.i++;
      step();
    },
    g5() {
      recordAnswer(.5);
      round.i++;
      step();
    },
    g1() {
      recordAnswer(1);
      round.i++;
      step();
    },
    home() {
      close();
    },
    again() {
      start();
    },
    duels,
    nextduel() {
      const n = DUELS.findIndex(d => (stats.duels[d.id] ?? 0) < 4);
      duel(n < 0 || n === screenState.i ? (screenState.i + 1) % DUELS.length : n);
    },
    dn() {
      screenState.n++;
      screenState.a = null;
      duelStep();
    },
    mn() {
      screenState.n++;
      screenState.a = null;
      meetStep();
    },
    meet: meeting,
    judge,
    copy: copyPrompt,
    defnew() {
      defence();
    },
    d0() {
      rateDefence(0);
    },
    d5() {
      rateDefence(.5);
    },
    d1() {
      rateDefence(1);
    }
  };

  function openAwards(mode) {
    if (!awards || round) return;
    screenState = awards.initial(mode);
    awards.render();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) {
      return;
    }
    const d = b.dataset;
    if (d.awards) return openAwards(d.awards);
    if (b.id === 'go') {
      return start();
    }
    if (d.home) {
      return close();
    }
    if (d.floor) {
      return floor(+d.floor);
    }
    if (d.start) {
      return start(FLOORS[d.start - 1]);
    }
    if (d.tempo) {
      stats.tempo = +d.tempo;
      saveProgress('tempo');
      home();
      return $(`[data-tempo="${stats.tempo}"]`).focus({
        preventScroll: true
      });
    }
    if (d.go) {
      return {
        duels,
        meeting,
        defence
      }[d.go]();
    }
    if (d.opt) {
      const s = round.q[round.i];
      s.a = d.opt;
      if (s.k === 's' && level(s.id) < 1) {
        progress[s.id] = [ 1, Date.now(), Date.now(), 0 ];
      }
      recordAnswer(s.a === s.id ? 1 : 0);
      return step();
    }
    if (d.duel) {
      return duel(+d.duel);
    }
    if (d.side) {
      screenState.a = +d.side;
      if (screenState.a === DUELS[screenState.i].q[screenState.q[screenState.n]][1]) {
        screenState.ok++;
      }
      return duelStep();
    }
    if (d.meet) {
      screenState.a = +d.meet;
      if (screenState.a === MEETING[screenState.q[screenState.n]][1]) {
        screenState.ok++;
      }
      return meetStep();
    }
    if (d.reset) {
      confirmReset();
      return $('[data-keep]').focus();
    }
    if (d.keep) {
      home();
      return $('[data-reset]').focus();
    }
    if (d.wipe) {
      progress = {};
      litOnce.clear();
      stats = emptyProgress(stats.tempo, Date.now());
      practiceCounts.clear();
      if (!saveProgress('reset')) {
        warnStorage('resetError');
      }
      home();
      scrollTo(0, 0);
      $('#go').focus({
        preventScroll: true
      });
      return;
    }
    if (d.k) {
      actions[d.k]?.();
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'ans' && screenState) {
      screenState.text = e.target.value;
    }
  });

  document.addEventListener('keydown', e => {
    if (view.hidden || e.isComposing) {
      return;
    }
    if (e.target.tagName === 'SELECT' && e.key !== 'Tab') return;
    if (e.key === 'Escape') {
      e.preventDefault();
      return close();
    }
    if (e.key === 'Tab') {
      const stops = [ ...view.querySelectorAll('button:not(:disabled),summary,textarea,select,input:not(:disabled),a[href]') ].filter(el => el.getClientRects().length);
      if (!stops.length) {
        return;
      }
      const first = stops[0], last = stops.at(-1), active = document.activeElement;
      if (active === view || !view.contains(active) || (e.shiftKey ? active === first : active === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || /TEXTAREA|INPUT/.test(e.target.tagName)) {
      return;
    }
    if (/^[1-4]$/.test(e.key)) {
      const o = view.querySelectorAll('.opts button:not(:disabled):not(.voice)')[e.key - 1];
      if (o) {
        e.preventDefault();
        o.click();
      }
    }
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'SUMMARY') {
      const c = view.querySelectorAll('.act .cta');
      if (c.length === 1) {
        e.preventDefault();
        c[0].click();
      }
    }
  });

  $('#export').addEventListener('click', () => {
    const u = URL.createObjectURL(new Blob([ JSON.stringify({
      app: 'orakulum',
      v: 1,
      ...snapshot()
    }) ], {
      type: 'application/json'
    }));
    const a = Object.assign(document.createElement('a'), {
      href: u,
      download: 'hotel-orakulum-' + today() + '.json'
    });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 5000);
  });

  $('#import').addEventListener('change', async e => {
    const f = e.target.files[0], m = $('#backup');
    e.target.value = '';
    if (!f) {
      return;
    }
    try {
      if (f.size > 2e5) {
        throw Error('size');
      }
      const o = JSON.parse(await f.text());
      if (o.app !== 'orakulum' || o.v != null && o.v !== 1) {
        throw Error('format');
      }
      const {p, m: settings} = readProgress(o);
      try { syncProgress(); } catch { warnStorage('loadError'); }
      stats.reset = 0;
      mergeProgress(p, {
        ...settings,
        reset: 0
      });
      stats.tempo = settings.tempo;
      rememberLights(p, o.A);
      practiceCounts.clear();
      const saved = saveProgress('restore');
      home();
      setMessage(m, saved ? 'restored' : 'temporary');
    } catch {
      setMessage(m, 'invalid');
    }
  });

  let installPrompt = null;
  const installButton = $('#install'), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const isIOS = /iPhone|iPad/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  if (!standalone && isIOS && location.protocol !== 'file:') {
    $('#ios').hidden = false;
  }
  addEventListener('beforeinstallprompt', e => {
    if (standalone || typeof e.prompt !== 'function') {
      return;
    }
    e.preventDefault();
    installPrompt = e;
    installButton.hidden = false;
  });
  installButton.addEventListener('click', async () => {
    if (!installPrompt) {
      return;
    }
    const event = installPrompt;
    installPrompt = null;
    installButton.hidden = true;
    try {
      await event.prompt();
      await event.userChoice;
    } catch {
      setMessage($('#backup'), 'installError');
    }
  });
  addEventListener('appinstalled', () => {
    installPrompt = null;
    installButton.hidden = true;
    $('#ios').hidden = true;
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    let wait = null, mine = false;
    const ready = w => {
      wait = w;
      $('#toast').hidden = false;
    };
    navigator.serviceWorker.register('./sw.js', {
      updateViaCache: 'none'
    }).then(reg => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        ready(reg.waiting);
      }
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) {
            ready(w);
          }
        });
      });
    }).catch(() => {
      setMessage($('#backup'), 'offlineError');
    });
    $('#update').addEventListener('click', () => {
      mine = true;
      wait?.postMessage('skip');
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (mine) {
        location.reload();
      }
    });
  }
  if (history.state?.v) {
    history.replaceState(null, '');
  }
  addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    try {
      if (!syncProgress()) return;
      if (view.hidden) renderHome();
      else if (screenState?.k === 'awards') awards.render();
    } catch { warnStorage('loadError'); }
  });
  home();
  const requestedAwards = new URLSearchParams(location.search).get('awards');
  if (['keys', 'game'].includes(requestedAwards)) openAwards(requestedAwards);
}
