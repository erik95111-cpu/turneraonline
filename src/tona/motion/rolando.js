// Rolando: el hover descansa mientras la página se desplaza y solo vuelve cuando el mouse se mueve. Con el cursor
// quieto en medio de la pantalla, el scroll pasa pantallas y botones por debajo de él, y el hover se encendería solo.
// La clase .is-scrolling entra en el <html> con el primer evento de scroll (Lenis también dispara el scroll nativo) y
// sale con el primer movimiento del mouse después de que el scroll se detiene; el CSS solo aplica el hover sin ella.
// El clic, el foco y el toque siguen valiendo.
const html = document.documentElement;
const subs = new Set();
let on = false, parado = true, timer = 0, px = NaN, py = NaN;

function liga(v) {
  if (v === on) return;
  on = v;
  html.classList.toggle('is-scrolling', v);
  subs.forEach((f) => f(v));
}

addEventListener('scroll', () => {
  liga(true);
  parado = false;
  clearTimeout(timer);
  timer = setTimeout(() => { parado = true; }, 160);
}, { passive: true });

// el mouse se movió de verdad: la posición en pantalla cambió (Safari deja movementX/Y en cero fuera del pointer lock)
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const mexeu = e.clientX !== px || e.clientY !== py;
  px = e.clientX; py = e.clientY;
  if (on && parado && mexeu) liga(false);
}, { passive: true });

export const rolando = {
  get on() { return on; },
  /** f(true) cuando el scroll empieza, f(false) cuando el mouse vuelve a moverse después */
  sub(f) { subs.add(f); },
};
