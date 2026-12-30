// Objetos del saludo. Siguen apenas el cursor, se arrastran y vuelven a su sitio;
// un toque lleva a la portada del proyecto al que pertenecen. Son un atajo: el camino principal son las portadas.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const items = [...document.querySelectorAll('.objects img')];
  if (!hero || !items.length) return;
  hero.addEventListener('pointermove', (e) => {
    if (calm.matches || e.pointerType !== 'mouse') return;
    hero.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
  });
  hero.addEventListener('pointerleave', () => { hero.style.removeProperty('--mx'); hero.style.removeProperty('--my'); });

  const visit = (el) => {
    const card = document.querySelector(`.works img[src*="${el.dataset.for}"]`)?.closest('.project');
    if (!card) return;
    card.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    if (!calm.matches) card.animate([{ rotate: '0deg' }, { rotate: '-1.6deg', scale: 1.02 }, { rotate: '1deg' }, { rotate: '0deg' }], { duration: 650, delay: 350, easing: 'ease-out' });
  };
  items.forEach((el) => {
    let from = null, far = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      from = { x: e.clientX, y: e.clientY };
      far = false;
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-held');
    });
    el.addEventListener('pointermove', (e) => {
      if (!from) return;
      const x = e.clientX - from.x, y = e.clientY - from.y;
      far ||= Math.hypot(x, y) > 6;
      if (far) el.style.translate = `${x}px ${y}px`;
    });
    const drop = () => { from = null; el.classList.remove('is-held'); el.style.translate = ''; };
    el.addEventListener('pointerup', () => { const tap = from && !far; drop(); if (tap) visit(el); });
    ['pointercancel', 'lostpointercapture'].forEach((t) => el.addEventListener(t, drop));
  });
})();
