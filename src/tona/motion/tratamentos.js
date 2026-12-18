// Tratamientos: las tres fotos son pestañas. El clic, el toque, Enter/espacio y las flechas del teclado cambian el
// área; la foto elegida se abre más ancha y la lista de al lado cambia por fundido. El scroll nunca cambia nada.
export function tratamentos() {
  const lista = document.querySelector('.trat__cards');
  if (!lista) return;
  const abas = [...lista.querySelectorAll('[role="tab"]')];
  const paineis = abas.map((a) => document.getElementById(a.getAttribute('aria-controls')));

  function escolhe(i, foca = false) {
    abas.forEach((a, k) => {
      const on = k === i;
      a.classList.toggle('is-ativo', on);
      a.setAttribute('aria-selected', String(on));
      a.tabIndex = on ? 0 : -1;
      paineis[k].classList.toggle('is-ativo', on);
      paineis[k].toggleAttribute('inert', !on);
    });
    if (foca) abas[i].focus({ preventScroll: true });
  }
  abas.forEach((a, i) => {
    a.addEventListener('click', () => escolhe(i));
    a.addEventListener('keydown', (e) => {
      const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (passo) { e.preventDefault(); escolhe((i + passo + abas.length) % abas.length, true); }
      if (e.key === 'Home') { e.preventDefault(); escolhe(0, true); }
      if (e.key === 'End') { e.preventDefault(); escolhe(abas.length - 1, true); }
    });
  });
}
