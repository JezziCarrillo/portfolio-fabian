// Menú en pantallas angostas
document.querySelectorAll('.navbar').forEach((bar) => {
  const toggle = bar.querySelector('.navbar__toggle');
  const menu = bar.querySelector('.navbar__menu');
  if (!toggle || !menu) return;
  const set = (open) => {
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  bar.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
    set(false);
    toggle.focus();
  });
});

// Comparador: al aparecer, el panel se desliza hasta la mitad para mostrar que se puede mover
document.querySelectorAll('.compare').forEach((box) => {
  const input = box.querySelector('input');
  let frame = 0;
  const set = (v) => {
    input.value = v;
    box.style.setProperty('--pos', v + '%');
    box.classList.toggle('hide-before', v < 18);
    box.classList.toggle('hide-after', v > 82);
  };
  input.addEventListener('input', () => { cancelAnimationFrame(frame); set(+input.value); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { set(50); return; }
  set(100);
  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || getComputedStyle(box).visibility === 'hidden') return;
    seen.disconnect();
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, Math.max(0, now - start - 250) / 1100);
      set(100 - 50 * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }, { threshold: 0.5 });
  seen.observe(box);
  box.addEventListener('gallery:show', () => { seen.unobserve(box); seen.observe(box); });
});

// Copiar el correo
document.querySelectorAll('[data-copy]').forEach((button) => {
  const label = button.textContent;
  button.addEventListener('click', async () => {
    let message = '¡Listo, te leo!';
    try { await navigator.clipboard.writeText(button.dataset.copy); } catch { message = 'No se pudo copiar'; }
    button.textContent = message;
    setTimeout(() => { button.textContent = label; }, 2000);
  });
});
