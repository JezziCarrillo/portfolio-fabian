// El recorrido del inicio. Cada cuadro es una posición de la cámara sobre la misma carretera:
// bajar la página hace avanzar los cuadros y muestra la ficha de cada parada.
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const drive = document.querySelector('.drive');
  const canvas = drive?.querySelector('.drive__canvas');
  const ctx = canvas?.getContext('2d', { alpha: false });
  const TOTAL = 84;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Línea del menú: cuánto se ha recorrido entre una sección y otra
  const menu = document.querySelector('.navbar__menu');
  const bar = document.querySelector('.navbar');
  const line = document.createElement('span');
  line.className = 'way-line';
  line.setAttribute('aria-hidden', 'true');
  const narrow = matchMedia('(max-width: 48rem)');
  const placeLine = () => (narrow.matches ? bar : menu).append(line);
  narrow.addEventListener('change', placeLine);
  placeLine();
  const links = [...menu.querySelectorAll('a')];
  const progress = () => {
    const max = root.scrollHeight - innerHeight;
    if (narrow.matches) { line.style.setProperty('--p', clamp(scrollY / max)); }
    const tops = ['.drive', '#como-trabajo', '#sobre-mi', '#contacto'].map((s) => document.querySelector(s).getBoundingClientRect().top + scrollY - innerHeight * 0.4);
    tops[0] = 0;
    tops[3] = Math.min(tops[3], max - 4);
    let i = tops.findLastIndex((t) => scrollY >= t);
    i = Math.max(0, i);
    links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    if (narrow.matches) return;
    // Entre enlaces, el punto viaja en proporción al tramo recorrido
    const w = menu.offsetWidth, mid = links.map((a) => (a.offsetLeft + a.offsetWidth / 2) / w);
    const t = i < 3 ? clamp((scrollY - tops[i]) / (tops[i + 1] - tops[i])) : 1;
    line.style.setProperty('--p', i < 3 ? mid[i] + (mid[i + 1] - mid[i]) * t : mid[3] + (1 - mid[3]) * clamp((scrollY - tops[3]) / Math.max(1, max - tops[3])));
  };
  addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', progress);
  progress();

  // Objetos sueltos: se arrastran y vuelven a su sitio
  document.querySelectorAll('.floats img').forEach((el) => {
    let from = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      from = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-held');
    });
    el.addEventListener('pointermove', (e) => { if (from) el.style.translate = `${e.clientX - from.x}px ${e.clientY - from.y}px`; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.addEventListener(t, () => { from = null; el.classList.remove('is-held'); el.style.translate = ''; }));
  });

  if (!ctx || calm.matches) return;

  const tall = matchMedia('(max-aspect-ratio: 4/5)');
  const stops = [...drive.querySelectorAll('[data-stop]')];
  const title = drive.querySelector('[data-title]');
  // [avance de la página, cuadro]. En cada parada los cuadros casi se detienen para poder leer.
  const plan = () => (tall.matches
    ? [[0, 0], [0.05, 0], [0.2, 13], [0.35, 16], [0.47, 31], [0.62, 34], [0.75, 59], [0.9, 62], [1, 83]]
    : [[0, 0], [0.05, 0], [0.2, 17], [0.35, 20], [0.47, 34], [0.62, 37], [0.75, 62], [0.9, 65], [1, 83]]);
  const shown = [[-1, 0.09], [0.18, 0.385], [0.45, 0.65], [0.73, 0.925]];
  const center = [0, 0.27, 0.54, 0.82];
  const frameAt = (p) => {
    const k = plan();
    const i = Math.max(1, k.findIndex(([q]) => q >= p));
    const [a, x] = k[i - 1], [b, y] = k[i];
    return x + (y - x) * clamp((p - a) / (b - a));
  };

  drive.classList.add('is-live');
  let set = '', images = [], now = 0, goal = 0, busy = false, drawn = '', rest = 0;
  const folder = () => `img/ruta/${tall.matches ? 'alto' : 'ancho'}${root.dataset.theme === 'dark' ? '-n' : ''}/`;

  // Primero un cuadro de cada ocho y luego los intermedios: el recorrido funciona desde el inicio
  const load = () => {
    const mine = folder();
    if (mine === set) return;
    set = mine;
    images = [];
    drawn = '';
    const order = [];
    [16, 8, 4, 2, 1].forEach((s) => { for (let i = 0; i < TOTAL; i += s) if (!order.includes(i)) order.push(i); });
    order.splice(1, 0, TOTAL - 1);
    const queue = [...new Set(order)];
    const next = async () => {
      const i = queue.shift();
      if (i === undefined || set !== mine) return;
      const img = new Image();
      img.src = mine + String(i).padStart(3, '0') + '.webp';
      try { await img.decode(); if (set === mine) { images[i] = img; wake(); } } catch {}
      next();
    };
    for (let i = 0; i < 6; i++) next();
  };

  const size = () => {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * d);
    canvas.height = Math.round(r.height * d);
    ctx.imageSmoothingQuality = 'high';
    drawn = '';
  };
  const paint = (img, alpha) => {
    const s = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.globalAlpha = alpha;
    // En vertical se recorta un poco abajo, para dejar el punto y las vallas en el centro
    const cut = tall.matches ? Math.min(h - canvas.height, h * 0.14) : 0;
    ctx.drawImage(img, (canvas.width - w) / 2, canvas.height - h + cut, w, h);
  };
  const near = (f, dir) => { for (let i = f; i >= 0 && i < TOTAL; i += dir) if (images[i]) return i; return -1; };
  const draw = (f) => {
    const a = near(Math.floor(f), -1), b = near(Math.ceil(f), 1);
    if (a < 0 && b < 0) return;
    let t = a < 0 ? 1 : b < 0 || a === b ? 0 : (f - a) / (b - a);
    // Mientras faltan cuadros intermedios se muestra el más cercano, sin mezclar dos imágenes distintas
    if (b - a > 1) t = Math.round(t);
    const key = `${a} ${b} ${t.toFixed(2)}`;
    if (key === drawn) return;
    drawn = key;
    if (t < 1) paint(images[a], 1);
    if (t > 0) paint(images[b], t);
    ctx.globalAlpha = 1;
  };

  const read = () => {
    const r = drive.getBoundingClientRect(), stage = innerHeight - bar.offsetHeight;
    // El último tramo queda debajo de la hoja que sube
    const p = clamp((bar.offsetHeight - r.top) / (r.height - 2 * stage));
    goal = frameAt(p);
    // Al detenerse, la cámara descansa en un cuadro exacto y las pantallas se leen nítidas
    clearTimeout(rest);
    rest = setTimeout(() => { goal = Math.round(goal); wake(); }, 90);
    stops.forEach((s, i) => s.classList.toggle('is-on', p >= shown[i][0] && p < shown[i][1]));
    title.classList.toggle('is-off', p > 0.08);
    wake();
  };
  const tick = () => {
    now += (goal - now) * 0.16;
    if (Math.abs(goal - now) < 0.01) now = goal;
    draw(now);
    if (now !== goal) requestAnimationFrame(tick); else busy = false;
  };
  function wake() { if (!busy) { busy = true; requestAnimationFrame(tick); } }

  // Un enlace a una parada, o llegar a ella con el teclado, lleva a su punto del camino
  const topOf = (i) => drive.offsetTop - bar.offsetHeight + center[i] * (drive.offsetHeight - 2 * (innerHeight - bar.offsetHeight));
  const go = (i, smooth) => scrollTo({ top: topOf(i), behavior: smooth ? 'smooth' : 'instant' });
  const byHash = (hash) => stops.findIndex((s) => s.id && '#' + s.id === hash);
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a) return;
    const i = byHash(a.hash);
    if (i < 0) return;
    e.preventDefault();
    history.pushState(null, '', a.hash);
    go(i, true);
  });
  addEventListener('load', () => { const i = byHash(location.hash); if (i >= 0) go(i, false); });

  // Los enlaces de las paradas ocultas siguen en el orden del teclado
  stops.forEach((s, i) => s.addEventListener('focusin', () => { if (!s.classList.contains('is-on')) go(i, false); }));

  new MutationObserver(load).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  tall.addEventListener('change', () => { load(); read(); });
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', () => { size(); read(); });
  size();
  load();
  read();
  now = goal;
})();
