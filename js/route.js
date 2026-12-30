// El recorrido: el punto sale del final del título, baja por los márgenes, cruza entre franjas
// y llega al contacto justo cuando su círculo empieza a crecer. Es decorativo.
(() => {
  const main = document.querySelector('main');
  const from = main?.querySelector('.hero .display');
  const to = main?.querySelector('.band--grow');
  if (!from || !to) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';
  const make = (n, c) => { const e = document.createElementNS(NS, n); if (c) e.setAttribute('class', c); return e; };
  const svg = make('svg', 'route');
  svg.setAttribute('aria-hidden', 'true');
  const line = make('path'), dot = make('circle');
  svg.append(line, dot);
  main.append(svg);
  let marks = [], total = 0, size = 8, reach = 1, at = 0, frame = 0;

  const build = () => {
    const box = main.getBoundingClientRect();
    const mark = from.querySelector('.dot');
    if (!mark) return;
    // offset* ignora la animación de caída del punto
    const d = mark.getBoundingClientRect();
    const w = main.clientWidth, y = (e) => e.getBoundingClientRect().top - box.top;
    const gutter = parseFloat(getComputedStyle(main.querySelector('.container')).paddingLeft) / 2;
    const start = { x: d.left + d.width / 2 - box.left, y: d.top + d.height / 2 - box.top };
    size = d.width / 2;
    const cuts = [...main.querySelectorAll(':scope > .band')].slice(1).map(y);
    const end = { x: w / 2, y: y(to) + 64 };
    const r = Math.min(gutter, 20);
    let x = w - gutter, p = `M${start.x} ${start.y}H${x - r}Q${x} ${start.y} ${x} ${start.y + r}`;
    cuts.forEach((c, i) => {
      const last = i === cuts.length - 1;
      const next = last ? end.x : (x > w / 2 ? gutter : w - gutter);
      const s = Math.sign(next - x);
      p += `V${c - r}Q${x} ${c} ${x + s * r} ${c}H${next - s * r}Q${next} ${c} ${next} ${c + r}`;
      x = next;
    });
    p += `V${end.y}`;
    svg.setAttribute('viewBox', `0 0 ${w} ${main.offsetHeight}`);
    line.setAttribute('d', p);
    total = line.getTotalLength();
    marks = Array.from({ length: 401 }, (_, i) => line.getPointAtLength(total * i / 400).y);
    line.style.strokeDasharray = total;
    // El viaje termina cuando el contacto asoma por debajo de la pantalla
    reach = Math.max(1, to.getBoundingClientRect().top + scrollY - innerHeight * 0.88);
    run();
  };
  const goal = () => {
    const p = Math.min(1, scrollY / reach);
    const y = marks[0] + (marks[400] - marks[0]) * p;
    let i = marks.findLastIndex((m) => m <= y);
    return p === 0 ? 0 : Math.max(0, i) / 400 * total;
  };
  const draw = () => {
    const g = goal();
    at += (g - at) * 0.14;
    if (Math.abs(g - at) < 0.5) at = g;
    const p = line.getPointAtLength(at);
    const grow = Math.min(1, at / 200);
    dot.setAttribute('cx', p.x);
    dot.setAttribute('cy', p.y);
    dot.setAttribute('r', size + (7 - size) * grow);
    line.style.strokeDashoffset = total - at;
    svg.style.opacity = at > 1 ? 1 : 0;
    frame = at === g ? 0 : requestAnimationFrame(draw);
  };
  const run = () => { if (!calm.matches && total && !frame) frame = requestAnimationFrame(draw); };
  addEventListener('scroll', run, { passive: true });
  new ResizeObserver(build).observe(main);
  document.fonts?.ready.then(build);
  setTimeout(build, 2200); // cuando el punto ya terminó de caer
})();
