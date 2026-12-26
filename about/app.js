// Only the previous offline shell asks for app.js at a guide URL.
(async () => {
  if (!('serviceWorker' in navigator) || !document.getElementById('house')) return;
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {once:true});
  const apply = () => reg.waiting?.postMessage('skip');
  const watch = () => {
    reg.installing?.addEventListener('statechange', apply);
    apply();
  };
  reg.addEventListener('updatefound', watch);
  watch();
  await reg.update().catch(() => {});
  watch();
})();
