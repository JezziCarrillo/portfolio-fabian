// Movimiento. Se carga en <head> sin defer: así lo que va a entrar nunca parpadea antes.
//
// data-reveal="up"     texto y bloques: aparecen subiendo un poco
// data-reveal="image"  imágenes: se descubren de arriba hacia abajo
// data-reveal="line"   bloques con línea: se dibujan de izquierda a derecha
// data-reveal="words"  solo para el título .display: palabra por palabra
// data-reveal="group"  sus hijos entran uno tras otro; data-reveal-as elige cómo (up por defecto)
window.Motion = (() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const token = (name) => getComputedStyle(root).getPropertyValue(name).trim();
  const ms = (name) => { const v = token(name); return parseFloat(v) * (v.endsWith('ms') ? 1 : 1000); };
  const can = 'IntersectionObserver' in window && 'animate' in Element.prototype;
  if (can && !calm.matches) root.classList.add('motion');

  // El punto cae, se aplasta un poco y rebota
  const drop = (dot, delay = 0) => dot.animate([
    { opacity: 0, transform: 'translateY(-4em)', easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
    { opacity: 1, offset: 0.2 },
    { transform: 'translateY(0) scale(1.35, 0.65)', offset: 0.42, easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)' },
    { transform: 'translateY(-1.5em) scale(0.95, 1.05)', offset: 0.62, easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)' },
    { transform: 'translateY(0) scale(1.15, 0.85)', offset: 0.82, easing: 'ease-out' },
    { opacity: 1, transform: 'none' },
  ], { duration: 850, delay, fill: 'backwards' });
  const jump = (dot) => dot.animate([
    { transform: 'scale(1.3, 0.7)', offset: 0.15, easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)' },
    { transform: 'translateY(-2.5em) scale(0.95, 1.05)', offset: 0.5, easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)' },
    { transform: 'scale(1.3, 0.7)', offset: 0.85 },
    { transform: 'none' },
  ], { duration: 600 });

  const enter = (el, delay = 0) => {
    el.classList.add('is-in');
    if (calm.matches) return;
    const ease = token('--ease-out');
    const base = ms('--duration-base');
    const slow = ms('--duration-slow');
    const run = (node, frames, duration = base, wait = 0) =>
      node.animate(frames, { duration, delay: delay + wait, easing: ease, fill: 'backwards' });
    const up = [{ opacity: 0, transform: `translateY(${token('--shift')})` }, { opacity: 1, transform: 'none' }];
    const uncover = [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }];
    const settle = [{ transform: 'scale(1.06)' }, { transform: 'none' }];

    if (el.matches('.project')) {
      run(el.querySelector('.project__media'), uncover, slow);
      run(el.querySelector('.project__media img'), settle, slow);
      run(el.querySelector('.project__body'), up, base, 160);
      return;
    }
    const kind = el.dataset.reveal;
    if (kind === 'image') {
      run(el, uncover, slow);
      const img = el.querySelector(':scope > img');
      if (img) run(img, settle, slow);
    } else if (kind === 'line') {
      run(el, [{ clipPath: 'inset(-4px 100% -4px -4px)' }, { clipPath: 'inset(-4px -4px -4px -4px)' }], slow);
    } else if (kind === 'words') {
      const words = el.querySelectorAll('.word');
      words.forEach((w, i) => run(w, [{ opacity: 0, transform: 'translateY(0.35em)' }, { opacity: 1, transform: 'none' }], base, i * 55));
      const dot = el.querySelector('.dot');
      if (dot) drop(dot, delay + words.length * 55 + 200);
    } else run(el, up);
  };

  // Lo que entra al mismo tiempo se escalona, con un tope para no hacer esperar
  const step = (els) => els.forEach((el, i) => enter(el, Math.min(i, 5) * ms('--stagger')));

  let seen;
  const prepare = (scope = document) => {
    if (!root.classList.contains('motion')) return;
    scope.querySelectorAll('[data-reveal="group"]').forEach((g) => {
      [...g.children].forEach((c) => { c.dataset.reveal ||= g.dataset.revealAs || 'up'; });
    });
    scope.querySelectorAll('[data-reveal="words"]:not([data-split])').forEach((el) => {
      const dot = el.querySelector(':scope > .dot');
      dot?.remove();
      if (el.children.length) { el.dataset.reveal = 'up'; if (dot) el.append(dot); return; }
      const words = el.textContent.trim().split(/\s+/);
      el.dataset.split = '';
      el.textContent = '';
      words.forEach((w, i) => {
        const s = document.createElement('span');
        s.className = 'word';
        s.textContent = w;
        el.append(i ? ' ' : '', s);
      });
      if (dot) el.lastElementChild.append(dot);
    });
    seen ||= new IntersectionObserver((entries) => {
      const now = [];
      entries.forEach((e) => {
        const past = e.boundingClientRect.bottom < 0;
        if (!e.isIntersecting && !past) return;
        seen.unobserve(e.target);
        // Lo que quedó arriba (por un enlace a mitad de página) no se anima
        if (past) e.target.classList.add('is-in'); else now.push(e.target);
      });
      step(now);
    }, { threshold: [0, 0.12] , rootMargin: '0px 0px -24px 0px' });
    scope.querySelectorAll('[data-reveal]:not([data-reveal="group"]):not(.is-in)').forEach((el) => seen.observe(el));
  };

  // El teclado nunca llega a algo invisible
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest?.('[data-reveal]:not(.is-in):not([data-reveal="group"])');
    if (el) el.classList.add('is-in');
  });
  // Al llegar al final de la página no queda nada escondido
  addEventListener('scroll', () => {
    if (innerHeight + scrollY < root.scrollHeight - 2) return;
    document.querySelectorAll('.motion [data-reveal]:not(.is-in):not([data-reveal="group"])').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) enter(el);
    });
  }, { passive: true });

  const replay = (scope) => {
    const els = [...scope.querySelectorAll('[data-reveal]:not([data-reveal="group"])')];
    els.forEach((el) => el.getAnimations({ subtree: true }).forEach((a) => { if (!(a instanceof CSSTransition) && !(a instanceof CSSAnimation)) a.cancel(); }));
    step(els);
  };

  // Transición dentro de una misma página
  const swap = (change, cls) => {
    if (!document.startViewTransition || calm.matches) { change(); return Promise.resolve(); }
    root.classList.add(cls);
    const t = document.startViewTransition(change);
    return t.finished.catch(() => {}).finally(() => root.classList.remove(cls));
  };

  // Índice que sigue la lectura: <nav data-spy> con enlaces a #secciones
  const spy = (nav) => {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
    let current = -1;
    const update = () => {
      const line = innerHeight * 0.35;
      let i = targets.findLastIndex((t) => t && t.getBoundingClientRect().top <= line);
      if (innerHeight + scrollY >= root.scrollHeight - 2) i = links.length - 1;
      if (i === current) return;
      current = i;
      links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      if (i >= 0 && nav.scrollWidth > nav.clientWidth) {
        const a = links[i];
        nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' });
      }
    };
    addEventListener('scroll', update, { passive: true });
    update();
  };

  // En las portadas el punto sigue el cursor; en celular aparece donde se toca
  const follow = (card) => {
    const media = card.querySelector('.project__media');
    if (!media || !card.querySelector('.project__link')) return;
    const dot = document.createElement('span');
    dot.className = 'project__dot';
    dot.setAttribute('aria-hidden', 'true');
    dot.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
    media.append(dot);
    const place = (e) => {
      const r = media.getBoundingClientRect();
      const inside = e.clientY <= r.bottom;
      if (inside) {
        // Al aparecer lo hace en su sitio, sin viajar desde la esquina
        if (!media.classList.contains('has-dot')) { dot.style.transitionProperty = 'scale'; requestAnimationFrame(() => { dot.style.transitionProperty = ''; }); }
        dot.style.setProperty('--px', e.clientX - r.left + 'px');
        dot.style.setProperty('--py', e.clientY - r.top + 'px');
      }
      media.classList.toggle('has-dot', inside);
    };
    const hide = () => media.classList.remove('has-dot');
    card.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') place(e); });
    card.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') place(e); });
    card.addEventListener('pointerleave', hide);
    card.addEventListener('pointercancel', hide);
    addEventListener('pageshow', hide);
  };

  document.addEventListener('DOMContentLoaded', () => {
    prepare();
    if (!calm.matches) {
      document.querySelectorAll('.project').forEach(follow);
      document.querySelectorAll('.dot').forEach((d) => {
        ['pointerenter', 'pointerdown'].forEach((t) => d.addEventListener(t, () => { if (!d.getAnimations().length) jump(d); }));
      });
    }
    document.querySelectorAll('[data-spy]').forEach(spy);
  });

  // ---------- Cambio de página
  // Donde el navegador no anima el paso entre páginas, se usa un fundido corto.
  const native = 'onpagereveal' in window;
  const store = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch {} return null; };
  const name = (media) => {
    document.querySelectorAll('.project__media').forEach((m) => { m.style.viewTransitionName = ''; });
    if (media) media.style.viewTransitionName = 'portada';
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.protocol !== location.protocol || a.host !== location.host) return;
    if (a.pathname === location.pathname) return;
    if (!/(\.html|\/)$/.test(a.pathname)) return;
    const media = a.closest('.project')?.querySelector('.project__media');
    if (media) { name(media); store('caso', a.pathname); }
    if (native || calm.matches) return;
    e.preventDefault();
    root.classList.add('is-leaving');
    setTimeout(() => { location.href = a.href; }, ms('--duration-fast'));
  });

  // Al volver desde un caso, la portada regresa a su card
  // Si el navegador cancela la animación, la página cambia igual y no se reporta error
  addEventListener('pageswap', (e) => { e.viewTransition?.ready?.catch(() => {}); e.viewTransition?.finished.catch(() => {}); });
  addEventListener('pagereveal', (e) => {
    e.viewTransition?.ready.catch(() => {});
    if (!e.viewTransition || document.querySelector('.case-cover')) return;
    const from = store('caso');
    const link = from && [...document.querySelectorAll('.project__link')].find((a) => a.pathname === from);
    const card = link?.closest('.project');
    if (!card) return;
    card.classList.add('is-in');
    name(card.querySelector('.project__media'));
    e.viewTransition.finished.catch(() => {}).finally(() => name(null));
  });
  addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('is-leaving'); });

  return { prepare, replay, swap };
})();
