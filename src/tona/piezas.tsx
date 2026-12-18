/* Piezas comunes de la portada (las mismas de la plantilla): la flecha de los botones, el "+" y la foto con niebla. */

const FLECHA = "M3 11 11 3M4.5 3H11v6.5";
const CRUZ = "M7 1.5v11M1.5 7h11";

export function Seta({ cruz = false }: { cruz?: boolean }) {
  const d = cruz ? CRUZ : FLECHA;
  const props = cruz
    ? { stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const }
    : { stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <span className="botao__seta" aria-hidden="true">
      <svg viewBox="0 0 14 14" fill="none"><path d={d} {...props} /></svg>
      <svg viewBox="0 0 14 14" fill="none"><path d={d} {...props} /></svg>
    </span>
  );
}

export function Mais() {
  return (
    <span className="mais" aria-hidden="true">
      <svg viewBox="0 0 14 14" fill="none"><path d={CRUZ} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
    </span>
  );
}

/** La niebla que cubre la foto mientras llega (la copia desenfocada de 168 px que hay al lado de cada foto) */
export function Nevoa({ foto }: { foto: string }) {
  return (
    <span className="nevoa" aria-hidden="true">
      <img src={`/img/${foto}-nevoa.webp`} alt="" loading="lazy" decoding="async" />
    </span>
  );
}

export function IconoReloj() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 4.6V8l2.2 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconoPrecio() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 8.6 8.4 2.7h4.9v4.9L7.4 13.5 2.5 8.6Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="10.6" cy="5.4" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function IconoFlechaChica() {
  return (
    <svg viewBox="0 0 14 14" fill="none">
      <path d="M3 11 11 3M4.5 3H11v6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
