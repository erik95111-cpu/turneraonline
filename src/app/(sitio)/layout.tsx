import type { Viewport } from "next";
import Image from "next/image";
import { getConfig } from "@/lib/config";
import { prisma } from "@/lib/db";
import { linkWhatsapp, resumenHorarios } from "@/lib/formato";
import { RedesSociales } from "@/components/RedesSociales";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#f7f1e8" };

/* Las páginas de reservar, gift cards y "mi reserva", con la misma paleta y letras que la portada. Los enlaces a la
   portada son <a> comunes (recargan la página): la portada arma su movimiento una vez por carga. */
export default async function SitioLayout({ children }: { children: React.ReactNode }) {
  const [cfg, franjas] = await Promise.all([getConfig(), prisma.horarioAtencion.findMany()]);
  const horarios = resumenHorarios(franjas);
  return (
    <div className="tema-mc flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 px-3 pt-3">
        <div className="barra-mc mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pr-1.5 pl-1.5 sm:pr-2">
          <a href="/" className="flex items-center gap-3 rounded-full pr-3">
            <Image src="/logo.png" alt="" width={40} height={40} className="rounded-full" priority />
            <span className="letra-nombre hidden text-[0.95rem] tracking-[0.14em] sm:inline">Healthy Skin</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm md:flex">
            <a href="/#tratamientos" className="hover:text-gold">Tratamientos</a>
            <a href="/#profesional" className="hover:text-gold">Quién te atiende</a>
            <a href="/#dudas" className="hover:text-gold">Dudas</a>
            {cfg.giftcardsActivas && <a href="/gift-cards" className="hover:text-gold">Gift cards</a>}
          </nav>
          <a href="/reservar" className="btn-oro !px-5 !py-2.5 !text-[0.8rem]">Reservar turno</a>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer id="contacto" className="px-3 pb-3">
        <div className="pie-mc mx-auto max-w-[1416px] rounded-[28px] text-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3">
            <div className="flex items-center gap-4">
              <Image src="/logo.png" alt="MC Healthy Skin" width={72} height={72} className="rounded-full" />
              <div>
                <p className="letra-marca text-4xl leading-none">Healthy Skin</p>
                <p className="mt-2 text-[0.65rem] tracking-[0.28em] uppercase opacity-80">Dermatocosmiatría</p>
              </div>
            </div>
            <div className="space-y-2 text-sm opacity-90">
              <p className="mb-3 text-[0.65rem] tracking-[0.28em] uppercase opacity-80">Contacto</p>
              {cfg.whatsapp && (
                <p><a className="underline-offset-4 hover:underline" href={linkWhatsapp(cfg.whatsapp, "Hola! Quería hacer una consulta")} target="_blank" rel="noopener">WhatsApp · {cfg.whatsapp}</a></p>
              )}
              {cfg.direccion && (
                <p><a className="underline-offset-4 hover:underline" href={`https://maps.google.com/?q=${encodeURIComponent(cfg.direccion)}`} target="_blank" rel="noopener">{cfg.direccion}</a></p>
              )}
              <div className="pt-3"><RedesSociales instagram={cfg.instagram} tiktok={cfg.tiktok} /></div>
            </div>
            <div className="text-sm opacity-90 md:text-right">
              <p className="mb-3 text-[0.65rem] tracking-[0.28em] uppercase opacity-80">Días de atención</p>
              {horarios.map((h) => <p key={h}>{h}</p>)}
              <p className="mt-3">Reservá online y recibí la confirmación por mail.</p>
            </div>
          </div>
          <p className="border-t border-white/15 py-5 text-center text-xs opacity-70">
            © {new Date().getFullYear()} {cfg.nombreNegocio}
          </p>
        </div>
      </footer>
    </div>
  );
}
