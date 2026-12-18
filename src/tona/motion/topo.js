// Barra superior: transparente en lo alto de la página; cuando la página baja se quita de en medio y, cuando sube,
// vuelve como cápsula esmerilada. Marca la sección actual en el menú. En el celular, el botón de dos rayas abre el
// menú a pantalla completa.
import { irPara, trava, solta } from './rolagem.js';

export function topo() {
  const el = document.querySelector('[data-topo]');
  if (!el) return;
  const links = [...document.querySelectorAll('.topo__link, .menu__link')];
  const abre = el.querySelector('.topo__abre');
  const menu = document.getElementById('menu');
  let ultimo = scrollY, desceu = 0, subiu = 0;

  const estado = () => {
    const y = scrollY;
    const d = y - ultimo;
    ultimo = y;
    const noAlto = y < 56; // allá arriba es la franja transparente del hero; de ahí hacia abajo, cápsula
    el.classList.toggle('is-solto', !noAlto);
    if (menu?.classList.contains('is-aberto')) { el.classList.remove('is-fora'); desceu = subiu = 0; return; }
    if (y < 8) { el.classList.remove('is-fora'); desceu = subiu = 0; return; }
    // bajando, se quita de en medio enseguida (si no, los enlaces quedan escritos encima de lo que pasa por debajo);
    // subiendo un poco, vuelve
    if (d > 0) { desceu += d; subiu = 0; if (desceu > 20) el.classList.add('is-fora'); }
    else if (d < 0) { subiu -= d; desceu = 0; if (subiu > 48 || y < 56) el.classList.remove('is-fora'); }
  };
  addEventListener('scroll', estado, { passive: true });
  estado();
  // el foco del teclado dentro de la barra la trae de vuelta
  el.addEventListener('focusin', () => el.classList.remove('is-fora'));

  // sección actual
  const secoes = links.filter((l) => l.getAttribute('href')?.startsWith('#')).map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.toggleAttribute('aria-current', false));
        links.filter((l) => l.getAttribute('href') === `#${e.target.id}`).forEach((l) => l.setAttribute('aria-current', 'true'));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    [...new Set(secoes)].forEach((s) => io.observe(s));
  }

  // anclas: la página se desplaza hasta la sección con la curva de la casa
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    const alvo = document.querySelector(a.getAttribute('href'));
    if (!alvo) return;
    e.preventDefault();
    fecha();
    const y = alvo.id === 'inicio' ? 0 : alvo.getBoundingClientRect().top + scrollY - (alvo.dataset.cena !== undefined ? 0 : 24);
    irPara(y);
    history.replaceState(null, '', a.getAttribute('href'));
  });

  // menú del celular
  function fecha() {
    if (!menu || !menu.classList.contains('is-aberto')) return;
    menu.classList.remove('is-aberto');
    abre?.setAttribute('aria-expanded', 'false');
    abre?.setAttribute('aria-label', 'Abrir el menú');
    solta();
    setTimeout(() => { if (!menu.classList.contains('is-aberto')) menu.hidden = true; }, 460);
  }
  function abreMenu() {
    menu.hidden = false;
    [...menu.querySelectorAll('.menu__link')].forEach((l, i) => l.style.setProperty('--i', i));
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-aberto')));
    abre.setAttribute('aria-expanded', 'true');
    abre.setAttribute('aria-label', 'Cerrar el menú');
    el.classList.remove('is-fora');
    trava();
  }
  abre?.addEventListener('click', () => (menu.classList.contains('is-aberto') ? fecha() : abreMenu()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') fecha(); });
}
