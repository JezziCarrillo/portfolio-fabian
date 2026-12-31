// Visualizador: miniaturas, flechas, deslizar y vista ampliada.
document.querySelectorAll('.gallery').forEach((gallery) => {
  const view = gallery.querySelector('.gallery__view');
  const slides = [...gallery.querySelectorAll('.gallery__slide')];
  const thumbs = gallery.querySelector('.gallery__thumbs');
  const caption = gallery.querySelector('.gallery__caption');
  const count = gallery.querySelector('.gallery__count');
  const zoom = gallery.querySelector('[data-zoom]');
  let at = 0;

  const buttons = slides.map((slide, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Ver imagen ${i + 1}: ${slide.dataset.caption}`);
    const imgs = [...slide.querySelectorAll('img')];
    b.classList.toggle('is-pair', imgs.length > 1);
    b.append(...imgs.map((img) => Object.assign(new Image(), { src: img.src, alt: '' })));
    b.addEventListener('click', () => show(i));
    thumbs.append(b);
    return b;
  });

  const show = (i) => {
    at = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === at));
    buttons.forEach((b, k) => (k === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    caption.textContent = slides[at].dataset.caption;
    count.textContent = `${at + 1} de ${slides.length}`;
    const b = buttons[at];
    thumbs.scrollTo({ left: b.offsetLeft - thumbs.offsetLeft - (thumbs.clientWidth - b.offsetWidth) / 2 });
    slides[at].querySelector('.compare')?.dispatchEvent(new Event('gallery:show'));
  };
  gallery.querySelector('[data-prev]').addEventListener('click', () => show(at - 1));
  gallery.querySelector('[data-next]').addEventListener('click', () => show(at + 1));
  gallery.addEventListener('keydown', (e) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move || e.target.matches('input')) return; // en una comparación, las flechas mueven el panel
    e.preventDefault();
    show(at + move);
    if (document.activeElement.closest('.gallery__thumbs')) buttons[at].focus();
  });

  // Deslizar cambia de imagen, salvo en una comparación, donde mueve el panel
  let startX = null;
  view.addEventListener('touchstart', (e) => { startX = e.target.closest('.compare') ? null : e.touches[0].clientX; }, { passive: true });
  view.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1));
  });

  // La vista ampliada mueve el mismo visualizador a un diálogo, sin duplicarlo
  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Imagen ampliada');
  const home = document.createComment('gallery');
  gallery.before(home);
  document.body.append(dialog);
  zoom.addEventListener('click', () => {
    if (dialog.open) { dialog.close(); return; }
    const space = document.createElement('div');
    space.style.height = gallery.offsetHeight + 'px';
    space.dataset.space = '';
    home.after(space);
    dialog.append(gallery);
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    zoom.setAttribute('aria-label', 'Cerrar');
    zoom.focus();
  });
  dialog.addEventListener('close', () => {
    home.parentNode.querySelector('[data-space]')?.remove();
    home.after(gallery);
    document.documentElement.style.overflow = '';
    zoom.setAttribute('aria-label', 'Ampliar');
    zoom.focus({ preventScroll: true });
  });

  show(0);
  gallery.classList.add('is-ready');
});
