// Reproductor. Sin JavaScript quedan los controles nativos del navegador.
// data-autoplay: arranca sin sonido al entrar en pantalla, salvo que la persona prefiera menos movimiento.
document.querySelectorAll('.player').forEach((box) => {
  const video = box.querySelector('video');
  const svg = (cls, d) => `<svg class="${cls}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const time = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  video.controls = false;
  box.insertAdjacentHTML('beforeend', `<div class="player__bar">
    <button class="btn btn--icon" type="button" data-play aria-label="Reproducir">${svg('icon-play', 'M6 4l10 6-10 6z')}${svg('icon-pause', 'M7 4v12M13 4v12')}</button>
    <input class="scrub" type="range" min="0" max="100" step="0.1" value="0" aria-label="Avance del video">
    <span class="player__time">0:00</span>
    <button class="btn btn--icon" type="button" data-full aria-label="Pantalla completa">${svg('', 'M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4')}</button></div>`);
  const play = box.querySelector('[data-play]');
  const scrub = box.querySelector('.scrub');
  const clock = box.querySelector('.player__time');
  let stoppedByUser = false;

  const paint = () => {
    const d = video.duration || 0;
    const pct = d ? (video.currentTime / d) * 100 : 0;
    scrub.value = pct;
    scrub.style.setProperty('--fill', pct + '%');
    scrub.setAttribute('aria-valuetext', `${time(video.currentTime)} de ${time(d)}`);
    clock.textContent = `${time(video.currentTime)} / ${time(d)}`;
  };
  const sync = () => {
    box.classList.toggle('is-playing', !video.paused);
    play.setAttribute('aria-label', video.paused ? 'Reproducir' : 'Pausar');
  };
  const toggle = () => {
    stoppedByUser = !video.paused;
    if (video.paused) video.play().catch(() => {}); else video.pause();
  };
  play.addEventListener('click', toggle);
  video.addEventListener('click', toggle);
  ['play', 'pause', 'ended'].forEach((e) => video.addEventListener(e, sync));
  ['timeupdate', 'loadedmetadata', 'seeked'].forEach((e) => video.addEventListener(e, paint));
  scrub.addEventListener('input', () => {
    if (video.duration) video.currentTime = (scrub.value / 100) * video.duration;
  });
  box.querySelector('[data-full]').addEventListener('click', () => {
    if (video.requestFullscreen) video.requestFullscreen(); else video.webkitEnterFullscreen?.(); // iPhone
  });
  if (video.readyState) paint();

  new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < 0.2) { video.pause(); return; }
    if (entry.intersectionRatio < 0.6) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('autoplay' in box.dataset && !calm && !stoppedByUser) { video.muted = true; video.play().catch(() => {}); }
  }, { threshold: [0, 0.2, 0.6] }).observe(video);
});
