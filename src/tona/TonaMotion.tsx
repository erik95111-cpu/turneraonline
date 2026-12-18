"use client";

import { useEffect } from "react";

/** Arranca el movimiento de la portada (scroll suave, aperturas, pestañas, preguntas) una vez hidratada la página */
export function TonaMotion() {
  useEffect(() => {
    import("./main.js").then((m) => m.iniciarTona());
  }, []);
  return null;
}
