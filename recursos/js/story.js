// Relato del caso: cada dato de la frase muestra su nota.
// Sin JavaScript se ven todas las notas.
document.querySelectorAll('.story').forEach((story) => {
  const facts = [...story.querySelectorAll('.story__fact')];
  const notes = facts.map((f) => document.getElementById(f.getAttribute('aria-controls')));
  const show = (i) => facts.forEach((f, k) => {
    f.setAttribute('aria-pressed', k === i);
    notes[k].classList.toggle('is-active', k === i);
  });
  facts.forEach((f, i) => {
    // Son <span role="button"> porque un <button> no se parte entre líneas como el texto
    f.addEventListener('click', () => show(i));
    f.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      show(i);
    });
  });
  show(0);
  story.classList.add('is-ready');
});
