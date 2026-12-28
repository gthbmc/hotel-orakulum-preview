(() => {
  const language = document.getElementById('language');
  const current = document.documentElement.lang;
  const url = new URL(document.querySelector('link[rel=canonical]').href);
  const root = document.documentElement.hasAttribute('data-root');
  const languages = new Set([...language.options].map(opt => opt.value));
  function link(code) {
    return new URL((root ? './' : '../') + code + '/', location.href);
  }
  if (root) {
    const choices = [new URLSearchParams(location.search).get('lang'), ...(navigator.languages || [navigator.language])];
    const code = choices.filter(Boolean).map(v => v.toLowerCase().split('-')[0]).find(v => languages.has(v)) || 'en';
    const target = link(code);
    target.hash = location.hash;
    location.replace(target);
    return;
  }
  language.addEventListener('change', () => {
    if (languages.has(language.value)) location.assign(link(language.value));
  });
  addEventListener('pageshow', () => { language.value = current; });

  const share = document.getElementById('share');
  const text = document.getElementById('share-text');
  const input = document.getElementById('manual');
  const info = document.getElementById('status');
  const native = typeof navigator.share === 'function' && (!navigator.canShare || navigator.canShare({url:url.href}));
  const label = native ? share.dataset.share : share.dataset.copy;
  text.textContent = label;
  share.title = share.ariaLabel = label;
  share.hidden = false;
  let timer;
  share.onclick = async () => {
    input.hidden = true;
    if (native) {
      try { await navigator.share({url:url.href}); return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url.href);
      info.textContent = share.dataset.copied;
      info.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => { info.hidden = true; }, 2500);
    } catch {
      input.hidden = false;
      input.value = url.href;
      input.focus();
      input.select();
    }
  };
  document.querySelectorAll('article details').forEach(answer => {
    answer.addEventListener('toggle', () => {
      if (answer.open) for (const other of answer.parentElement.querySelectorAll('details')) {
        if (other !== answer) other.open = false;
      }
    });
  });
})();

// A short English scene accompanies the same story in the reader's language.
(() => {
  const clip = document.querySelector('.recording audio');
  const button = document.querySelector('.listen');
  const label = button.querySelector('span');
  const time = button.querySelector('small');
  const durationLabel = '0:14';
  time.textContent = durationLabel;
  const jump = document.querySelector('.listen-link');
  if (!clip.canPlayType('audio/mpeg')) return;
  function show(playing) {
    button.classList.toggle('playing', playing);
    label.textContent = playing ? button.dataset.stop : button.dataset.play;
    if (!playing) time.textContent = durationLabel;
  }
  function stop() {
    clip.pause();
    clip.currentTime = 0;
    show(false);
  }
  function start() {
    clip.play().catch(err => {
      if (err.name !== 'AbortError') {
        show(false);
        label.textContent = button.dataset.error;
      }
    });
  }
  clip.addEventListener('play', () => show(true));
  clip.addEventListener('pause', () => show(false));
  clip.addEventListener('timeupdate', () => {
    if (!clip.paused && isFinite(clip.duration)) {
      const remaining = Math.ceil(clip.duration - clip.currentTime);
      time.textContent = '0:' + String(remaining).padStart(2, '0');
    }
  });
  button.onclick = () => clip.paused ? start() : stop();
  jump.addEventListener('click', e => {
    if (!e.metaKey && !e.shiftKey && !e.ctrlKey && !e.altKey && clip.paused) start();
  });
  window.addEventListener('pagehide', stop);
  clip.hidden = true;
  button.hidden = false;
})();
