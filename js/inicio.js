// Inicio: el punto del hero, la línea del menú y el camino entre proyectos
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

  if (calm.matches) return;

  // ---------- Casos: el dispositivo de la portada se inclina con el cursor
  const opener = document.querySelector('.opener');
  if (opener) {
    opener.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      opener.style.setProperty('--tx', ((e.clientX / innerWidth - 0.5) * 20).toFixed(1));
      opener.style.setProperty('--ty', ((0.5 - e.clientY / innerHeight) * 10).toFixed(1));
    });
    return;
  }

  // ---------- Curvas de nivel: un relieve suave dibujado en vivo. Las colinas (hills) lo levantan donde se necesita
  const seed = Array.from({ length: 4096 }, (_, i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); });
  const lean = (i, k, x, y) => { const a = seed[(i & 63) + (k & 63) * 64] * Math.PI * 2; return Math.cos(a) * x + Math.sin(a) * y; };
  const noise = (x, y) => {
    const i = Math.floor(x), k = Math.floor(y), u = x - i, v = y - k;
    const s = u * u * u * (u * (u * 6 - 15) + 10), t = v * v * v * (v * (v * 6 - 15) + 10);
    const a = lean(i, k, u, v), b = lean(i + 1, k, u - 1, v), c = lean(i, k + 1, u, v - 1), d = lean(i + 1, k + 1, u - 1, v - 1);
    return 0.5 + 0.75 * (a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t);
  };
  const relief = (canvas) => {
    const ctx = canvas.getContext('2d'), CELL = 13, STEP = 0.1;
    let W = 0, H = 0, cols = 0, rows = 0, grid = new Float32Array(0), color = '';
    const fit = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      cols = Math.ceil(W / CELL) + 2; rows = Math.ceil(H / CELL) + 1;
      grid = new Float32Array(cols * rows);
      color = getComputedStyle(document.body).getPropertyValue('--curve').trim();
    };
    const draw = (ox, t, hills) => {
      const first = Math.floor(ox / CELL), dx = first * CELL - ox;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = (c + first) * CELL, y = r * CELL;
        let z = 1.1 * noise(x * 0.0034 + 7, y * 0.0034 + t) + 0.25 * noise(x * 0.009, y * 0.009 - t);
        for (const h of hills) { const q = ((x - ox - h.x) ** 2 + (y - h.y) ** 2) / (h.r * h.r); if (q < 9) z += h.z * Math.exp(-q); }
        grid[r * cols + c] = z / STEP;
      }
      ctx.clearRect(0, 0, W, H);
      const thin = new Path2D(), bold = new Path2D();
      for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
        const a = grid[r * cols + c], b = grid[r * cols + c + 1], e = grid[(r + 1) * cols + c + 1], d = grid[(r + 1) * cols + c];
        const lo = Math.ceil(Math.min(a, b, e, d)), hi = Math.floor(Math.max(a, b, e, d));
        const x = c * CELL + dx, y = r * CELL;
        for (let l = lo; l <= hi; l++) {
          const p = l % 5 ? thin : bold, s = [];
          if ((a < l) !== (b < l)) s.push(x + CELL * (l - a) / (b - a), y);
          if ((b < l) !== (e < l)) s.push(x + CELL, y + CELL * (l - b) / (e - b));
          if ((d < l) !== (e < l)) s.push(x + CELL * (l - d) / (e - d), y + CELL);
          if ((a < l) !== (d < l)) s.push(x, y + CELL * (l - a) / (d - a));
          for (let i = 0; i + 3 < s.length; i += 4) { p.moveTo(s[i], s[i + 1]); p.lineTo(s[i + 2], s[i + 3]); }
        }
      }
      ctx.lineCap = 'round';
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgb(${color} / 0.34)`;
      ctx.stroke(thin);
      ctx.strokeStyle = `rgb(${color} / 0.62)`;
      ctx.stroke(bold);
    };
    return { ctx, fit, draw, size: () => [W, H] };
  };

  // ---------- Hero: el punto sigue el cursor y el relieve se levanta a su alrededor
  const hero = document.querySelector('.hello');
  const dot = hero.querySelector('.hello__dot');
  const land = relief(hero.querySelector('canvas'));
  let at = null, aim = null, frame = 0, before = 0, seen = false, touched = -1e9;
  dot.style.display = 'block';
  // Sin cursor, el punto pasea alrededor del título
  const wander = (t) => {
    const [W, H] = land.size(), s = t / 1000 * 0.32 - 0.7;
    // En pantallas angostas va por la franja libre de abajo, para no pisar el texto
    if (W < 760) return { x: W * (0.5 + 0.38 * Math.cos(s)), y: H - 40 + 12 * Math.sin(s * 2) };
    return { x: W * (0.5 + 0.455 * Math.cos(s)), y: H * (0.5 + 0.4 * Math.sin(s)) };
  };
  const roam = (now) => {
    const dt = Math.min(40, now - before || 16);
    before = now;
    const to = aim && now - touched < 2600 ? aim : wander(now);
    at ||= { ...to };
    const k = 1 - Math.exp(-dt / 260), [W] = land.size();
    at.x += (to.x - at.x) * k;
    at.y += (to.y - at.y) * k;
    dot.style.translate = `${at.x.toFixed(1)}px ${at.y.toFixed(1)}px`;
    land.draw(0, now / 42000, [{ x: at.x, y: at.y, r: Math.min(190, W * 0.3), z: 0.95 }]);
    frame = seen ? requestAnimationFrame(roam) : 0;
  };
  const point = (e) => {
    const r = hero.getBoundingClientRect();
    aim = { x: e.clientX - r.left, y: e.clientY - r.top };
    touched = performance.now();
  };
  hero.addEventListener('pointermove', point);
  hero.addEventListener('pointerdown', point);
  hero.addEventListener('pointerleave', () => { touched = -1e9; });
  land.fit();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !frame) { before = performance.now(); frame = requestAnimationFrame(roam); } }).observe(hero);

  // ---------- Proyectos: un recorrido hacia adelante sobre el relieve. Al bajar avanza el carrito,
  // el siguiente proyecto se ve a lo lejos y crece hasta que llegas
  const drive = document.querySelector('.drive');
  const cases = [...drive.querySelectorAll('.case')];
  const names = [...drive.querySelectorAll('.road a')];
  const canvas = drive.querySelector('.lines');
  const ctx = canvas.getContext('2d');
  drive.classList.add('is-live');
  // El largo del recorrido sale de cuántos proyectos hay en la página
  drive.style.setProperty('--legs', cases.length - 1);
  const LAST = cases.length - 1, REST = 0.16, GAP = 46, NEAR = 10, FAR = 74, WIDE = 46, RISE = 0.42;
  const head = () => document.querySelector('.navbar').offsetHeight;
  const length = () => drive.offsetHeight - (innerHeight - head());
  const topOf = (i) => drive.offsetTop - head() + (length() * (i + REST)) / (LAST + 2 * REST);
  const ease = (f) => f * f * (3 - 2 * f);

  // El camino: serpentea entre paradas y pasa por cada una
  const stopX = cases.map((_, n) => (n ? (n % 2 ? -3 : -1.5) : 0));
  const trail = (z) => {
    const n = clamp(z / GAP, 0, LAST), i = Math.min(Math.floor(n), LAST - 1), f = ease(n - i);
    return stopX[i] + (stopX[i + 1] - stopX[i]) * f + 4.2 * Math.sin((z / GAP) * Math.PI * 2);
  };
  // El relieve: llano junto al camino y con colinas a los lados
  const height = (x, z) => {
    const side = ease(clamp((Math.abs(x - trail(z)) - 1.4) / 9));
    return side * Math.max(0, 7.5 * noise(x * 0.085 + 3, z * 0.085 + 9) - 1.1);
  };
  // Curvas de nivel calculadas una sola vez: finas para lo cercano, amplias para lo lejano
  const Z0 = -8, Z1 = LAST * GAP + FAR;
  const survey = (cell) => {
    const cols = Math.ceil((2 * WIDE) / cell) + 1, rows = Math.ceil((Z1 - Z0) / cell) + 1, g = new Float32Array(cols * rows), bands = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) g[r * cols + c] = height(c * cell - WIDE, r * cell + Z0) / RISE - 0.5;
    for (let r = 0; r < rows - 1; r++) {
      const out = [];
      for (let c = 0; c < cols - 1; c++) {
        const a = g[r * cols + c], b = g[r * cols + c + 1], e = g[(r + 1) * cols + c + 1], d = g[(r + 1) * cols + c];
        const x = c * cell - WIDE, z = r * cell + Z0;
        for (let l = Math.ceil(Math.min(a, b, d, e)); l <= Math.max(a, b, d, e); l++) {
          const s = [];
          if ((a < l) !== (b < l)) s.push(x + (cell * (l - a)) / (b - a), z);
          if ((b < l) !== (e < l)) s.push(x + cell, z + (cell * (l - b)) / (e - b));
          if ((d < l) !== (e < l)) s.push(x + (cell * (l - d)) / (e - d), z + cell);
          if ((a < l) !== (d < l)) s.push(x, z + (cell * (l - a)) / (d - a));
          for (let i = 0; i + 3 < s.length; i += 4) out.push(s[i], s[i + 1], s[i + 2], s[i + 3], (l + 0.5) * RISE);
        }
      }
      bands.push(new Float32Array(out));
    }
    return { cell, bands };
  };
  const fine = survey(0.5), broad = survey(1.4);

  let W = 0, H = 0, unit = 0, sky = 0, tall = 0, tone = {}, spots = [], pos = null, aimPos = 0, sway = 0, swayTo = 0, nod = 0, nodTo = 0, running = 0, clock = 0, near = -1;
  const render = () => {
    const z0 = pos * GAP - NEAR, f = unit * NEAR, mid = W / 2;
    const camX = trail(pos * GAP) * 0.55 + sway;
    const px = (x, d) => mid + (f * (x - camX)) / d, py = (y, d) => sky + (f * (tall - y)) / d;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    // Las curvas solo aparecen en el trayecto: en cada parada el fondo queda limpio
    const moving = ease(clamp((Math.abs(pos - Math.round(pos)) - 0.004) / 0.12));
    const layer = ({ cell, bands }, from, to, step) => {
      for (let d0 = to; d0 > from; d0 -= step) {
        const lo = Math.max(from, d0 - step), p = new Path2D();
        const r0 = Math.max(0, Math.round((z0 + lo - Z0) / cell)), r1 = Math.min(bands.length, Math.round((z0 + d0 - Z0) / cell));
        for (let r = r0; r < r1; r++) {
          const s = bands[r];
          for (let i = 0; i < s.length; i += 5) {
            const da = s[i + 1] - z0, db = s[i + 3] - z0;
            if (da < 1.5 || db < 1.5) continue;
            const xa = px(s[i], da), xb = px(s[i + 2], db);
            if ((xa < 0 && xb < 0) || (xa > W && xb > W)) continue;
            p.moveTo(xa, py(s[i + 4], da));
            p.lineTo(xb, py(s[i + 4], db));
          }
        }
        const m = (lo + d0) / 2;
        ctx.lineWidth = clamp(11 / m, 0.6, 1.5);
        ctx.strokeStyle = `rgb(${tone.curve} / ${(0.62 * moving * clamp((FAR - 8 - m) / 52) ** 1.5 * clamp((m - 1) / 5)).toFixed(3)})`;
        ctx.stroke(p);
      }
    };
    if (moving) { layer(broad, 21, FAR, 6); layer(fine, 2, 21, 3); }
    // El camino por recorrer va punteado; el recorrido, en coral
    const here = pos * GAP;
    for (let z = Math.ceil((z0 + 58) / 1.1) * 1.1; z > here + 0.7; z -= 1.1) {
      const d = z - z0, e = d + 0.5;
      ctx.lineWidth = clamp(38 / d, 0.8, 5);
      ctx.strokeStyle = `rgb(${tone.ink} / ${(0.9 * clamp((62 - d) / 34)).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(px(trail(z), d), py(0, d));
      ctx.lineTo(px(trail(z + 0.5), e), py(0, e));
      ctx.stroke();
    }
    ctx.strokeStyle = tone.dot;
    for (let z = Math.max(z0 + 2, here - 8); z < here; z += 0.4) {
      const e = Math.min(z + 0.4, here);
      ctx.lineWidth = clamp(48 / (z - z0), 4, 13);
      ctx.beginPath();
      ctx.moveTo(px(trail(z), z - z0), py(0, z - z0));
      ctx.lineTo(px(trail(e), e - z0), py(0, e - z0));
      ctx.stroke();
    }
    const mark = (x, z, r, fill, edge) => {
      const d = z - z0;
      if (d < 2 || d > 62) return;
      const s = (r * NEAR) / d;
      ctx.beginPath();
      ctx.ellipse(px(x, d), py(0, d), s, s * 0.5, 0, 0, 7);
      ctx.fillStyle = fill; ctx.fill();
      ctx.lineWidth = Math.max(1, (3 * NEAR) / d); ctx.strokeStyle = edge; ctx.stroke();
    };
    cases.forEach((_, n) => mark(trail(n * GAP), n * GAP, 24, tone.paper, `rgb(${tone.ink})`));
    // El carrito: un sedán azul de tres volúmenes que gira con el camino y salta apenas al andar
    const yaw = Math.atan2(trail(here + 0.6) - trail(here - 0.6), 1.2), sin = Math.sin(yaw), cos = Math.cos(yaw), hop = 0.022 * moving * Math.sin(here * 5);
    const at3 = (...v) => { const [x, y, z] = v.map((n) => n * 0.86), d = NEAR + z * cos - x * sin; return [px(trail(here) + x * cos + z * sin, d), py(y + hop, d)]; };
    const face = (pts, color) => {
      const q = pts.map((v) => at3(...v));
      // Solo se pintan las caras que miran hacia ti
      if (q.reduce((s, [x, y], n) => { const [u, v] = q[(n + 1) % q.length]; return s + x * v - u * y; }, 0) >= 0) return;
      ctx.beginPath();
      q.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = color;
      ctx.lineJoin = 'round'; ctx.lineWidth = unit * 0.045;
      ctx.fill(); ctx.stroke();
    };
    // w0/w1: ancho abajo y arriba; b0/f0 y b1/f1: atrás y adelante, abajo y arriba
    const box = (x, y0, y1, w0, w1, b0, f0, b1, f1, [back, side, roof]) => {
      const A = [x - w0, y0, b0], B = [x + w0, y0, b0], C = [x + w0, y0, f0], D = [x - w0, y0, f0], E = [x - w1, y1, b1], F = [x + w1, y1, b1], G = [x + w1, y1, f1], I = [x - w1, y1, f1];
      face([D, A, E, I], side); face([B, C, G, F], side); face([A, B, F, E], back); face([E, F, G, I], roof);
    };
    const [gx, gy] = at3(0, 0, 0), wheel = ['#17181b', '#24262c', '#2e3037'];
    ctx.fillStyle = 'rgb(18 20 28 / 0.22)';
    ctx.beginPath(); ctx.ellipse(gx, gy + 2, unit * 0.6, unit * 0.26, 0, 0, 7); ctx.fill();
    // Una pieza sobre una cara: u y v van de 0 a 1 entre sus esquinas
    const patch = ([a, b, c, d], u0, u1, v0, v1, color) => {
      const at = (u, v) => a.map((_, i) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v);
      face([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], color);
    };
    const paint = ['#2b46ac', '#3451bd', '#5876da'], glass = '#1b2130', tire = '#17181b';
    [0.52, -0.5].forEach((z) => [-0.29, 0.29].forEach((x) => box(x, 0, 0.24, 0.07, 0.07, z - 0.1, z + 0.1, z - 0.13, z + 0.13, [tire, tire, tire])));
    // Carrocería con capó y baúl, y encima la cabina
    box(0, 0.11, 0.47, 0.37, 0.35, -0.86, 0.86, -0.84, 0.8, paint);
    box(0, 0.48, 0.78, 0.33, 0.26, -0.5, 0.46, -0.3, 0.16, paint);
    const tail = [[-0.37, 0.11, -0.86], [0.37, 0.11, -0.86], [0.35, 0.47, -0.84], [-0.35, 0.47, -0.84]];
    const rear = [[-0.33, 0.48, -0.5], [0.33, 0.48, -0.5], [0.26, 0.78, -0.3], [-0.26, 0.78, -0.3]];
    patch(rear, 0.1, 0.9, 0.16, 0.84, glass);
    patch(tail, 0.03, 0.97, 0.03, 0.14, '#1f3488');
    patch(tail, 0.36, 0.64, 0.36, 0.52, '#f3f1ea');
    // Luces traseras altas, en las esquinas
    [[0.03, 0.12], [0.88, 0.97]].forEach(([u0, u1]) => { patch(tail, u0, u1, 0.42, 0.92, '#e2412f'); patch(tail, u0 + 0.02, u1 - 0.02, 0.54, 0.62, '#ffe1b0'); });
    [-1, 1].forEach((k) => {
      const order = (q) => (k < 0 ? [q[1], q[0], q[3], q[2]] : q);
      const cabin = order([[k * 0.33, 0.48, -0.5], [k * 0.33, 0.48, 0.46], [k * 0.26, 0.78, 0.16], [k * 0.26, 0.78, -0.3]]);
      const m = (u) => (k < 0 ? 1 - u : u);
      [[0.13, 0.46], [0.52, 0.87]].forEach(([u, v]) => patch(cabin, Math.min(m(u), m(v)), Math.max(m(u), m(v)), 0.16, 0.82, glass));
      [0.52, -0.5].forEach((z) => [[0.15, tire], [0.075, '#c3c8d2']].forEach(([r, color]) => face(Array.from({ length: 14 }, (_, i) => { const t = (k * i * Math.PI) / 7; return [k * 0.372, 0.15 + r * Math.sin(t), z + r * Math.cos(t)]; }), color)));
    });
    // Cada pantalla vive en su parada: misma perspectiva que el mapa
    cases.forEach((c, n) => {
      const { shot, text, x, y } = spots[n], d = n * GAP - z0, s = NEAR / d;
      const on = d > NEAR * 0.42 && d < 62;
      shot.style.visibility = on ? 'visible' : 'hidden';
      if (on) {
        const rest = trail(n * GAP) * 0.55;
        const sx = mid + (x - mid + unit * (rest - camX)) * s, sy = sky + (y - sky) * s;
        shot.style.transform = `translate(${(sx - x).toFixed(1)}px, ${(sy - y).toFixed(1)}px) scale(${s.toFixed(4)})`;
        // De lejos se ve de lado y gira hacia ti al llegar
        shot.style.setProperty('--turn', (-34 * clamp((d - NEAR) / 24) + 40 * clamp((NEAR - d) / 6)).toFixed(2));
        shot.style.opacity = Math.min(clamp((62 - d) / 14), clamp((d - NEAR * 0.42) / (NEAR * 0.4))).toFixed(3);
      }
      const away = n - pos, show = clamp(1 - (Math.abs(away) - 0.03) / 0.13);
      text.style.opacity = show.toFixed(3);
      text.style.transform = `translateY(${(away * 160).toFixed(1)}px)`;
      c.classList.toggle('is-on', show > 0.02);
    });
    const now = Math.round(pos);
    if (now !== near) { near = now; names.forEach((a, n) => (n === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      const row = names[now].closest('ol'), li = names[now].parentElement;
      row.scrollTo({ left: li.offsetLeft - (row.clientWidth - li.offsetWidth) / 2, behavior: 'smooth' });
    }
    drive.style.setProperty('--tx', (sway * 13).toFixed(2));
    drive.style.setProperty('--ty', (nod * -9).toFixed(2));
    drive.style.setProperty('--done', (pos / LAST).toFixed(4));
  };
  const read = () => {
    // Cada parada tiene un tramo quieto para leerla
    const raw = clamp((scrollY - drive.offsetTop + head()) / length()) * (LAST + 2 * REST) - REST;
    const p = clamp(raw, 0, LAST), i = Math.min(Math.floor(p), LAST - 1);
    aimPos = i + ease(clamp((p - i - 0.12) / 0.76));
    if (!running) { clock = performance.now(); running = requestAnimationFrame(step); }
  };
  const step = (now) => {
    const k = 1 - Math.exp(-Math.min(40, now - clock) / 110);
    clock = now;
    pos += (aimPos - pos) * k;
    sway += (swayTo - sway) * k * 0.5;
    nod += (nodTo - nod) * k * 0.5;
    const still = Math.abs(aimPos - pos) < 0.0004 && Math.abs(swayTo - sway) < 0.004 && Math.abs(nodTo - nod) < 0.004;
    if (still) { pos = aimPos; sway = swayTo; nod = nodTo; }
    render();
    running = still ? 0 : requestAnimationFrame(step);
  };
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2), css = getComputedStyle(document.body), get = (v) => css.getPropertyValue(v).trim();
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * d; canvas.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    unit = clamp(W * 0.075, 44, 120);
    sky = H * (W < 832 ? 0.36 : 0.24);
    tall = (H - parseFloat(getComputedStyle(drive).getPropertyValue('--foot')) * 16 - 26 - sky) / unit;
    tone = { curve: get('--curve'), ink: get('--mark'), paper: get('--paper'), dot: get('--color-dot') };
    spots = cases.map((c) => {
      const shot = c.querySelector('.case__screen');
      return { shot, text: c.querySelector('.case__text'), x: c.offsetLeft + shot.offsetLeft + shot.offsetWidth / 2, y: c.offsetTop + shot.offsetTop + shot.offsetHeight };
    });
    read();
    if (pos === null) pos = aimPos;
    render();
  };

  // Ir directo a una parada también recorre el camino
  let trip = 0;
  const stop = () => { cancelAnimationFrame(trip); trip = 0; };
  const go = (i, travel = true) => {
    stop();
    const from = scrollY, to = topOf(i), t0 = performance.now(), time = 900 + 450 * Math.min(2, Math.abs(to - from) / innerHeight / 1.5);
    if (!travel) { scrollTo({ top: to, behavior: 'instant' }); return; }
    const move = (now) => {
      const f = clamp((now - t0) / time);
      scrollTo({ top: from + (to - from) * ease(f), behavior: 'instant' });
      trip = f < 1 ? requestAnimationFrame(move) : 0;
    };
    trip = requestAnimationFrame(move);
  };
  ['wheel', 'touchstart'].forEach((e) => addEventListener(e, stop, { passive: true }));
  const index = (hash) => cases.findIndex((c) => '#' + c.id === hash);
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a) return;
    stop();
    const i = a.hash === '#proyectos' ? 0 : index(a.hash);
    if (i < 0) return;
    e.preventDefault();
    history.replaceState(null, '', a.hash);
    go(i);
  });
  cases.forEach((c, i) => c.querySelector('.case__screen').addEventListener('click', () => { if (i !== near) go(i); }));
  addEventListener('keydown', (e) => {
    const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key], r = drive.getBoundingClientRect();
    if (!way || e.altKey || e.metaKey || e.ctrlKey || r.top > innerHeight / 2 || r.bottom < innerHeight / 2) return;
    e.preventDefault();
    go(clamp(near + way, 0, LAST));
  });
  drive.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { swayTo = (e.clientX / innerWidth - 0.5) * 1.4; nodTo = e.clientY / innerHeight - 0.5; read(); } });
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', () => { land.fit(); size(); });
  new MutationObserver(() => { land.fit(); size(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('load', () => { size(); const i = index(location.hash); if (i >= 0) setTimeout(() => go(i, false), 80); });
  document.fonts?.ready.then(size);
  size();
})();
