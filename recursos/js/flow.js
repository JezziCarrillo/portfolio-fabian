// Flujo paso a paso: punto sobre la pantalla, lista, flechas, deslizar o reproducción automática.
document.querySelectorAll('.flow').forEach((flow) => {
  const phone = flow.querySelector('.flow__phone');
  const screens = [...phone.querySelectorAll('img')];
  const steps = [...flow.querySelectorAll('.flow__steps button')];
  const count = flow.querySelector('.flow__count');
  const [prev, play, next] = ['prev', 'play', 'next'].map((k) => flow.querySelector(`[data-${k}]`));
  const last = steps.length - 1;
  let at = 0;
  let timer = null;

  const spot = document.createElement('button');
  spot.type = 'button';
  spot.className = 'flow__spot';
  phone.append(spot);
  const status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('aria-live', 'polite');
  flow.append(status);

  const show = (i, announce = true) => {
    at = Math.max(0, Math.min(last, i));
    screens.forEach((img, k) => {
      img.classList.toggle('is-active', k === at);
      img.classList.toggle('is-past', k < at);
      img.setAttribute('aria-hidden', k !== at);
    });
    steps.forEach((b, k) => {
      b.toggleAttribute('aria-current', k === at);
      if (k === at) b.setAttribute('aria-current', 'step');
      b.parentElement.classList.toggle('is-active', k === at);
    });
    const { x, y, tap } = screens[at].dataset;
    spot.style.setProperty('--x', x + '%');
    spot.style.setProperty('--y', y + '%');
    spot.setAttribute('aria-label', tap);
    count.textContent = `${at + 1} de ${last + 1}`;
    prev.setAttribute('aria-disabled', at === 0);
    next.setAttribute('aria-disabled', at === last);
    if (announce) status.textContent = `Paso ${at + 1} de ${last + 1}: ${steps[at].querySelector('.flow__title').textContent}`;
  };
  const stop = () => {
    clearInterval(timer);
    timer = null;
    flow.classList.remove('is-playing');
    play.setAttribute('aria-label', 'Reproducir el flujo');
  };
  const go = (i) => { stop(); show(i); };

  spot.addEventListener('click', () => go(at === last ? 0 : at + 1));
  steps.forEach((b, i) => b.addEventListener('click', () => go(i)));
  prev.addEventListener('click', () => go(at - 1));
  next.addEventListener('click', () => go(at + 1));
  play.addEventListener('click', () => {
    if (timer) { stop(); return; }
    if (at === last) show(0);
    flow.classList.add('is-playing');
    play.setAttribute('aria-label', 'Pausar el flujo');
    timer = setInterval(() => { show(at + 1); if (at === last) stop(); }, 2400);
  });
  flow.addEventListener('keydown', (e) => {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    go(at + move);
    if (document.activeElement.closest('.flow__steps')) steps[at].focus();
  });
  let startX = 0;
  phone.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  phone.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) go(at + (dx < 0 ? 1 : -1));
  });
  show(0, false);
  flow.classList.add('is-ready');
});
