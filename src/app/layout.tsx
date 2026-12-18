import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Montserrat, Yellowtail } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/lib/config";
import { SCRIPT_TEMA } from "@/components/BotonTema";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-montserrat",
});

/* Las dos letras del rediseño: el nombre en mayúsculas romanas (como el logo) y la cursiva de pincel de su Instagram */
const cinzel = Cinzel({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-cinzel" });
const yellowtail = Yellowtail({ subsets: ["latin"], weight: "400", variable: "--font-yellowtail" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "MC Healthy Skin · Dermatocosmiatría",
    template: "%s · MC Healthy Skin",
  },
  description:
    "Tratamientos faciales y de cuidado de la piel. Reservá tu turno online en MC Healthy Skin - Dermatocosmiatría.",
  openGraph: {
    title: "MC Healthy Skin · Dermatocosmiatría",
    description: "Reservá tu turno online.",
    images: ["/og.jpg"],
    locale: "es_AR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0b0a0c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={`${cormorant.variable} ${montserrat.variable} ${cinzel.variable} ${yellowtail.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
