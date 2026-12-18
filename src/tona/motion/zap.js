// WhatsApp: todo enlace con data-zap abre una conversación con la profesional ya con el mensaje escrito en el
// atributo. El número sale de la configuración del panel. Sin número (o sin JS), el enlace queda como está.
import { CLINICA } from '../config.js';

export function zap() {
  const numero = CLINICA.whatsapp;
  if (!numero) return;
  document.querySelectorAll('a[data-zap]').forEach((a) => {
    a.href = `https://wa.me/${numero}?text=${encodeURIComponent(a.dataset.zap)}`;
    a.target = '_blank';
    a.rel = 'noopener';
  });
}
