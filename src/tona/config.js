// Los datos de MC Healthy Skin que usa el JS. El número de WhatsApp llega desde la configuración del panel, en el
// atributo data-zap-numero de la página (solo dígitos, con código de país).
export const CLINICA = {
  get whatsapp() {
    return document.querySelector('[data-zap-numero]')?.getAttribute('data-zap-numero') || '';
  },
};
