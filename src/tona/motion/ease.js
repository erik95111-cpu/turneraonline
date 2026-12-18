// Curvas y tiempos de la casa. Tres duraciones (corta, media, larga), un escalonado y las curvas; todo el movimiento
// del sitio sale de aquí, para que todo tenga la misma firma: salidas largas y suaves, como algo que sale a la luz.
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(CustomEase, ScrollTrigger);

export const DUR = { s: 0.32, m: 0.7, l: 1.2 };
export const PASSO = 0.08; // escalonado entre piezas
export const QUEBRA = 900; // por debajo de esto, el layout del celular

export const desktop = () => innerWidth >= QUEBRA;
export const REDUZIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;

CustomEase.create('t-out', '0.22,1,0.36,1'); // todo lo que entra (easeOutQuint)
CustomEase.create('t-io', '0.65,0,0.35,1'); // cambio de estado (easeInOutCubic)
CustomEase.create('t-in', '0.5,0,0.75,0'); // todo lo que sale

export const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mistura = (a, b, t) => a + (b - a) * t;

export { gsap, ScrollTrigger };
