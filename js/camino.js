// Camino: el punto del hero, la línea del menú y los objetos que se arrastran
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Línea del menú: cuánto se ha recorrido entre una sección y otra (solo en el inicio)
  const sections = ['proyectos', 'como-trabajo', 'sobre-mi', 'contacto'].map((id) => document.getElementById(id));
  if (sections.every(Boolean)) {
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
    const tops = sections.map((s) => s.getBoundingClientRect().top + scrollY - innerHeight * 0.4);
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
  }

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

  // Hero: el punto entra, rodea cada objeto, duda, y al final encuentra la salida hacia los proyectos
  const hero = document.querySelector('.search');
  if (!hero) return;
  const path = hero.querySelector('path');
  const dot = hero.querySelector('.search__dot');
  const again = hero.querySelector('.search__again');
  const things = [1, 2, 3, 4].map((n) => hero.querySelector('.f' + n));
  let frame = 0;

  // Curva suave que pasa por todos los puntos. El tirador depende de cada tramo, así no se forman picos
  const curve = (p) => {
    const dir = p.map((_, i) => {
      const a = p[Math.max(0, i - 1)], c = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
      return [(c[0] - a[0]) / l, (c[1] - a[1]) / l];
    });
    return p.slice(1).reduce((d, q, i) => {
      const b = p[i], h = Math.hypot(q[0] - b[0], q[1] - b[1]) * 0.36, u = dir[i], v = dir[i + 1];
      return d + `C${[b[0] + u[0] * h, b[1] + u[1] * h, q[0] - v[0] * h, q[1] - v[1] * h, q[0], q[1]].map((n) => n.toFixed(1))}`;
    }, `M${p[0]}`);
  };
  const build = (free) => {
    const W = hero.clientWidth, H = hero.clientHeight;
    const jit = (v) => (free ? (Math.random() - 0.5) * 2 * v : 0);
    const spots = things.map((el) => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, r: el.offsetWidth * 0.62 }));
    // Una vuelta alrededor de un objeto, desde un ángulo y en un sentido
    const loop = ({ x, y, r }, from, turns, dir) => {
      const n = Math.round(turns * 7), out = [];
      for (let i = 0; i <= n; i++) {
        const a = from + dir * (i / 7) * Math.PI * 2, q = r * (1 + 0.16 * Math.sin(i * 1.7) + jit(0.1));
        out.push([clamp(x + Math.cos(a) * q, 6, W - 6), clamp(y + Math.sin(a) * q * 0.86, 6, H - 20)]);
      }
      return out;
    };
    const [a, b, c, d] = spots, turn = () => (free && Math.random() < 0.4 ? 2.1 : 1.15);
    return curve([
      [-20, a.y + H * 0.16],
      ...loop(a, Math.PI * 0.8, turn(), 1),
      ...loop({ x: W * 0.45 + jit(W * 0.06), y: a.y * 0.62, r: Math.min(34, W * 0.05) }, Math.PI * 0.5, 1.4, -1),
      ...loop(b, Math.PI, turn(), 1),
      [W - Math.max(9, W * 0.035), H * 0.42], [W - Math.max(9, W * 0.045), H * 0.58],
      ...loop(c, -Math.PI * 0.4, turn(), 1),
      [W * 0.62 + jit(W * 0.04), H - 78 + jit(14)], [W * 0.42, H - 62 + jit(12)],
      ...loop(d, 0, turn(), 1),
      [W * 0.4, H - 34], [W * 0.475, H - 62], [W * 0.5, H - 34], [W * 0.5, H],
    ].map((q) => q.map(Math.round)));
  };
  const put = (at) => { const q = path.getPointAtLength(at); dot.style.translate = `${q.x}px ${q.y}px`; return q; };
  const done = (len) => { path.style.strokeDasharray = 'none'; dot.style.opacity = 1; put(len - 30); };
  const run = (free) => {
    cancelAnimationFrame(frame);
    path.setAttribute('d', build(free));
    const len = path.getTotalLength(), stop = len - 30;
    if (calm.matches) { done(len); return; }
    const near = new Set(), T = 7000, t0 = performance.now() + (free ? 0 : 500);
    dot.style.opacity = 1;
    const step = (now) => {
      const t = clamp((now - t0) / T);
      // Va y se frena, como quien busca; al final acelera porque ya sabe por dónde es
      const e = t - 0.018 * Math.sin(t * Math.PI * 10) * (1 - t);
      const at = stop * clamp(e), q = put(at);
      path.style.strokeDasharray = `${at} ${len}`;
      things.forEach((el, i) => {
        if (near.has(i) || Math.hypot(el.offsetLeft + el.offsetWidth / 2 - q.x, el.offsetTop + el.offsetHeight / 2 - q.y) > el.offsetWidth * 0.8) return;
        near.add(i);
        el.animate([{ transform: 'none' }, { transform: 'translateY(-10px) rotate(-6deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
      });
      if (t < 1) { frame = requestAnimationFrame(step); return; }
      done(len);
      dot.animate([{ scale: 1 }, { scale: 1.6 }, { scale: 0.85 }, { scale: 1 }], { duration: 500, easing: 'ease-out' });
    };
    frame = requestAnimationFrame(step);
  };
  again.hidden = false;
  again.addEventListener('click', () => run(true));
  let width = 0;
  const ready = Promise.all(things.map((el) => el.decode().catch(() => {})));
  ready.then(() => { width = hero.clientWidth; run(false); });
  addEventListener('resize', () => {
    if (!width || hero.clientWidth === width) return;
    width = hero.clientWidth;
    cancelAnimationFrame(frame);
    path.setAttribute('d', build(false));
    done(path.getTotalLength());
  });
})();
