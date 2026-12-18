// Lo que va pegado al scroll (solo imagen y letra de fondo; el texto de leer entra por tiempo, en revela.js):
//   [data-trilho]    la fila de fotos de la clínica avanza de lado mientras la sección atraviesa la pantalla (en el
//                    celular se arrastra con el dedo, y este módulo no la toca);
//   [data-desliza]   las palabras gigantes de fondo se deslizan de lado; el número dice cuánto y hacia qué lado.
//                    Con data-modo="chega" (las mitades del nombre en el cierre), la pieza viene de afuera y se
//                    asienta en su lugar;
//   .agendar__mulher la mujer del cierre sube un poco más despacio que la página.
// Todo se recalcula desde la posición de la página en cada cuadro, sin estado acumulado: el scroll rápido no
// desalinea nada.
import { gsap, REDUZIDO, desktop, limita } from './ease.js';

export function desliza() {
  if (REDUZIDO) return { mede() {} };
  const trilhos = [...document.querySelectorAll('[data-trilho]')].map((janela) => ({ janela, fita: janela.firstElementChild, topo: 0, alt: 0, curso: 0 }));
  const fundos = [...document.querySelectorAll('[data-desliza]')].map((el) => ({ el, sec: el.closest('section'), k: parseFloat(el.dataset.desliza) || 0, chega: el.dataset.modo === 'chega', topo: 0, alt: 0, proprio: 0 }));
  const mulher = document.querySelector('.agendar__mulher');
  const fecho = mulher?.closest('section');
  let fTopo = 0, fAlt = 0, vh = innerHeight, vw = innerWidth;

  function mede() {
    vh = innerHeight; vw = innerWidth;
    const y = scrollY;
    trilhos.forEach((t) => {
      const r = t.janela.getBoundingClientRect();
      t.topo = r.top + y; t.alt = r.height;
      t.curso = Math.max(0, t.fita.scrollWidth - t.janela.clientWidth);
    });
    fundos.forEach((f) => { const r = f.sec.getBoundingClientRect(); f.topo = r.top + y; f.alt = r.height; f.proprio = f.el.parentElement.getBoundingClientRect().top + y; });
    if (fecho) { const r = fecho.getBoundingClientRect(); fTopo = r.top + y; fAlt = r.height; }
    desenha();
  }

  function desenha() {
    const y = scrollY;
    if (desktop()) {
      trilhos.forEach((t) => {
        // desde que el borde de arriba de la fila entra por el pie de la pantalla hasta que su pie sale por arriba
        const p = limita((y + vh - t.topo) / (vh + t.alt));
        t.fita.style.setProperty('--desliza', (-p * t.curso).toFixed(1));
      });
    }
    fundos.forEach((f) => {
      if (f.chega) {
        // llega de afuera y se asienta: desde que la pieza asoma por el pie de la pantalla hasta que pasa del medio
        const p = limita((y + vh - f.proprio) / (vh * 0.62));
        const e = 1 - (1 - p) ** 3;
        f.el.style.setProperty('--desliza', ((1 - e) * -f.k * vw * 0.22).toFixed(1));
      } else {
        const p = limita((y + vh - f.topo) / (vh + f.alt));
        f.el.style.setProperty('--desliza', ((p - 0.5) * f.k * vw * 0.5).toFixed(1));
      }
    });
    if (mulher) {
      const p = limita((y + vh - fTopo) / (vh * 0.9));
      mulher.style.setProperty('--sobe', ((1 - p) * vh * 0.16).toFixed(1));
    }
  }
  gsap.ticker.add(desenha);
  mede();
  return { mede };
}
