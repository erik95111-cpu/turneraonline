// Monta el scroll, la apertura del hero, las entradas por hito, la barra superior y las interacciones de cada
// sección. No hay pantalla de carga: la primera pintura ya es el hero, con la niebla de la foto, y la apertura es el
// foco llegando. Se monta una sola vez por carga de página (los enlaces que salen de la portada recargan la página).
import { ScrollTrigger } from './motion/ease.js';
import { criarRolagem } from './motion/rolagem.js';
import { palavras } from './motion/palavras.js';
import { revelacoes } from './motion/revela.js';
import { vidros } from './motion/vidro.js';
import { hero } from './motion/hero.js';
import { topo } from './motion/topo.js';
import { tratamentos } from './motion/tratamentos.js';
import { desliza } from './motion/desliza.js';
import { duvidas } from './motion/duvidas.js';
import { zap } from './motion/zap.js';
import { interacoes } from './motion/interacoes.js';
import './motion/rolando.js';

export function iniciarTona() {
  if (window.__tonaViva) return;
  window.__tonaViva = true;
  const html = document.documentElement;
  // sin transición en el primer cuadro (el bloqueo sale después de dos cuadros)
  requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('assentou')));

  history.scrollRestoration = 'manual';
  const lenis = criarRolagem();
  palavras();
  const h = hero();
  topo();
  tratamentos();
  duvidas();
  interacoes();
  const d = desliza();
  vidros(document);
  revelacoes(document);
  zap();

  let largura = innerWidth;
  const remede = () => { lenis?.resize(); ScrollTrigger.refresh(); d.mede(); };
  let tempo = 0;
  addEventListener('resize', () => {
    if (innerWidth === largura) return; // la barra del navegador del celular subiendo y bajando no vuelve a medir nada
    largura = innerWidth;
    clearTimeout(tempo);
    tempo = setTimeout(remede, 120);
  });
  document.fonts.ready.then(remede);
  if (document.readyState === 'complete') setTimeout(remede, 0);
  else addEventListener('load', remede, { once: true });
  // el acordeón de preguntas y las fotos que llegan cambian la altura de la página
  if ('ResizeObserver' in window) {
    let alt = document.body.offsetHeight;
    new ResizeObserver(() => { const a = document.body.offsetHeight; if (Math.abs(a - alt) > 2) { alt = a; clearTimeout(tempo); tempo = setTimeout(remede, 120); } }).observe(document.body);
  }

  h.entra();
}
