// Se carga en <head> sin defer para que la página no parpadee en el tema equivocado.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const read = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  const label = () => document.querySelectorAll('[data-theme-toggle]:not([data-keep-label])').forEach((b) =>
    b.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'));
  const apply = (t) => { root.dataset.theme = t; label(); };
  apply(read() || (system.matches ? 'dark' : 'light'));
  system.addEventListener('change', (e) => { if (!read()) apply(e.matches ? 'dark' : 'light'); });
  document.addEventListener('DOMContentLoaded', label);
  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-theme-toggle]');
    if (!button) return;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch {}
    const r = button.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    root.style.setProperty('--tx', x + 'px');
    root.style.setProperty('--ty', y + 'px');
    root.style.setProperty('--tr', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
    if (window.Motion) Motion.swap(() => apply(next), 'theme-shift'); else apply(next);
  });
})();
