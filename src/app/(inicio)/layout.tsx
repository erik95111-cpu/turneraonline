import type { Viewport } from "next";
import "@/tona/styles/site.css";

/* La portada (estilo Tona). Su hoja de estilo se carga solo acá; las letras vienen del layout raíz. */
export const viewport: Viewport = { themeColor: "#f7f1e8" };

export default function InicioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
