// El vidrio de cada tarjeta reposa justo encima del texto que vive en él, y llega de a poco. Para cada tarjeta con un
// bloque marcado con [data-vidro="holgura franja"] (en px: la holgura sobre el texto y la franja en que el vidrio se
// deshace en la foto):
//   --nevoa-borda  la franja, limitada al 24% de la altura de la tarjeta (en una tarjeta baja se encoge);
//   --pe           el borde de arriba del vidrio, en % de la altura: el vidrio queda lleno en la holgura, justo
//                  encima del texto.
// Sin el JS valen los valores del CSS. Vuelve a medir cuando la tarjeta cambia de tamaño y cuando llega la fuente.
export function vidros(raiz = document) {
  const fotos = [...raiz.querySelectorAll('.foto')].filter((f) => f.querySelector('[data-vidro]'));
  if (!fotos.length || !('ResizeObserver' in window)) return;
  const mede = (foto) => {
    const alvo = foto.querySelector('[data-vidro]');
    const h = foto.clientHeight;
    if (!h) return;
    // la posición del bloque por la caja de layout: las entradas solo mueven con transform, y eso no entra en la cuenta
    let y = 0;
    for (let n = alvo; n && n !== foto; n = n.offsetParent) y += n.offsetTop;
    const [folga = 16, faixa = 150] = alvo.dataset.vidro.split(/\s+/).filter(Boolean).map(Number);
    const b = Math.min(faixa, h * 0.24);
    foto.style.setProperty('--nevoa-borda', `${b.toFixed(1)}px`);
    foto.style.setProperty('--pe', Math.max(4, ((y - folga - b * 0.9) / h) * 100).toFixed(2));
  };
  const ro = new ResizeObserver((entradas) => entradas.forEach((e) => mede(e.target)));
  fotos.forEach((f) => { mede(f); ro.observe(f); });
  document.fonts?.ready.then(() => fotos.forEach(mede));
}
