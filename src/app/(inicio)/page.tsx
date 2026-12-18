import { prisma } from "@/lib/db";
import { getConfig } from "@/lib/config";
import { formatDuracion, formatPrecio, linkInstagram, linkTiktok, numeroWhatsapp, resumenHorarios } from "@/lib/formato";
import { pideSena } from "@/lib/sena";
import { CATEGORIA_COMBOS, conIncluye, textoIncluye } from "@/lib/combos";
import { VideoPresentacion } from "@/components/VideoPresentacion";
import { TonaMotion } from "@/tona/TonaMotion";
import { IconoFlechaChica, IconoPrecio, IconoReloj, Mais, Nevoa, Seta } from "@/tona/piezas";

export const dynamic = "force-dynamic";

/* Antes de pintar: las clases que esconden lo que entra por hito (solo con el JS andando; si no carga en 4 s, la
   página aparece entera), el movimiento reducido y el toque. */
const SCRIPT_INICIO = `(function(){var d=document.documentElement;d.classList.add('js','tona-pag');if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('reduzido');if(matchMedia('(hover: none)').matches)d.classList.add('toque');setTimeout(function(){if(!window.__tonaViva)d.classList.remove('js')},4000)})();`;

/** Cada categoría del panel con su foto y su nombre en la pestaña. Las que no estén acá usan la foto de detalle. */
const AREAS: Record<string, { rotulo: string; foto: string; foco: string; alt: string }> = {
  Faciales: { rotulo: "faciales", foto: "area-rosto", foco: "42% 30%", alt: "Mujer con los ojos cerrados y el rostro levantado, con un recorte de sol en la mejilla" },
  Corporales: { rotulo: "corporales", foto: "area-corpo", foco: "50% 40%", alt: "Mujer sentada de lado abrazando las rodillas, del hombro al tobillo" },
  Capilares: { rotulo: "capilares", foto: "area-cabelo", foco: "55% 35%", alt: "Mujer de espaldas con rizos largos sobre los hombros" },
  [CATEGORIA_COMBOS]: { rotulo: "combos", foto: "maos", foco: "50% 40%", alt: "Profesional con guantes aplica una máscara de arcilla en el rostro de una clienta" },
};
const AREA_OTRA = { foto: "clinica-detalhe", foco: "50% 50%", alt: "Repisa de piedra con frascos y toallas dobladas" };
/** Ancho de la versión chica de cada foto (las grandes son el archivo sin sufijo) */
const CHICA: Record<string, number> = { "area-rosto": 440, "area-corpo": 440, "area-cabelo": 440, maos: 520, "clinica-detalhe": 520 };

const reservar = (id?: string) => (id ? `/reservar?servicio=${id}` : "/reservar");
const contar = (n: number) => `${n} ${n === 1 ? "tratamiento" : "tratamientos"}`;
const slug = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Borrador: variantes de la portada para comparar (?portada=1…5) */
const NOMBRES: Record<string, [string, string]> = { "1": ["Healthy", "Skin"], "3": ["M", "C"] };

export default async function Portada({ searchParams }: { searchParams: Promise<{ portada?: string }> }) {
  const { portada = "" } = await searchParams;
  const variante = /^[1-5]$/.test(portada) ? portada : undefined;
  const [mitadA, mitadB] = (variante && NOMBRES[variante]) || ["HEALTHY", "SKIN"];
  const [cfg, servicios, franjas] = await Promise.all([
    getConfig(),
    prisma.servicio.findMany({ where: { activo: true }, orderBy: [{ orden: "asc" }, { nombre: "asc" }], include: conIncluye }),
    prisma.horarioAtencion.findMany(),
  ]);
  const horarios = resumenHorarios(franjas);
  const zap = cfg.whatsapp ? numeroWhatsapp(cfg.whatsapp) : "";
  const conSena = pideSena(cfg);
  const profesional = cfg.nombreProfesional || "Marye Costanzo";

  // Las áreas en el orden de siempre (faciales, corporales, capilares), los combos al final
  const orden = ["Faciales", "Corporales", "Capilares"];
  const categorias = [...new Set(servicios.map((s) => s.categoria))].sort((a, b) => {
    const pa = a === CATEGORIA_COMBOS ? 99 : orden.indexOf(a) === -1 ? 50 : orden.indexOf(a);
    const pb = b === CATEGORIA_COMBOS ? 99 : orden.indexOf(b) === -1 ? 50 : orden.indexOf(b);
    return pa - pb;
  });
  const areas = categorias.map((c) => ({ categoria: c, id: slug(c), ...(AREAS[c] ?? { rotulo: c.toLowerCase(), ...AREA_OTRA }), items: servicios.filter((s) => s.categoria === c) }));
  const faciales = servicios.filter((s) => s.categoria === "Faciales" && !s.esCombo);
  const destacado = faciales[0] ?? servicios.find((s) => !s.esCombo);
  const protocolo = faciales[1] ?? destacado;
  const sinCombos = servicios.filter((s) => !s.esCombo).length;

  const textoSena =
    cfg.senaTipo === "PORCENTAJE" ? `una seña del ${cfg.senaValor}% del tratamiento` : `una seña de ${formatPrecio(cfg.senaValor)}`;

  const dudas: { p: string; r: string[] }[] = [
    {
      p: "¿Cómo reservo mi turno?",
      r: [
        "Desde esta página: elegís el tratamiento, el día y el horario que te queden cómodos y completás tus datos. Ves solo los horarios libres, así que no hace falta esperar respuesta.",
        conSena ? "Te llega la confirmación por mail en cuanto se registra la seña." : "Te llega la confirmación por mail al instante.",
      ],
    },
    conSena
      ? {
          p: "¿Hay que dejar una seña?",
          r: [`Sí. Para confirmar el turno se abona ${textoSena} por WhatsApp. El horario queda apartado ${cfg.horasParaSena} horas mientras tanto, y el resto se paga el día del turno.`],
        }
      : { p: "¿Hay que dejar una seña?", r: ["No. El turno queda confirmado al reservar y el tratamiento se abona el día del turno."] },
    { p: "¿Puedo cancelar o cambiar el turno?", r: [cfg.politicaCancelacion, "Desde el mail de confirmación tenés el enlace para ver o cancelar tu turno."] },
    { p: "¿Me avisan antes del turno?", r: ["Sí. Antes de cada turno te llega un recordatorio con el día, el horario y el tratamiento."] },
  ];
  if (cfg.giftcardsActivas) {
    dudas.push({
      p: "¿Tienen gift cards?",
      r: [`Sí. Podés regalar un monto de ${formatPrecio(cfg.giftcardMonto)} o un tratamiento puntual. Se abona por WhatsApp, llega por mail lista para regalar y vale ${cfg.giftcardMeses} ${cfg.giftcardMeses === 1 ? "mes" : "meses"}.`],
    });
  }
  if (cfg.direccion) dudas.push({ p: "¿Dónde atienden?", r: [cfg.direccion, ...horarios] });

  const anio = new Date().getFullYear();

  return (
    <div className="tona" data-zap-numero={zap} data-portada={variante}>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT_INICIO }} />
      <a className="pular" href="#manifesto">Saltar al contenido</a>

      {/* ───────── barra superior ───────── */}
      <header className="topo" data-topo>
        <div className="topo__barra">
          <a className="topo__marca" href="#inicio" aria-label="MC Healthy Skin, inicio">
            <img src="/logo.png" alt="" width={40} height={40} />
            <span>Healthy Skin</span>
          </a>
          <nav className="topo__menu so-desk" aria-label="Secciones">
            <a className="topo__link" href="#tratamientos"><span>Tratamientos</span></a>
            <a className="topo__link" href="#profesional"><span>Quién te atiende</span></a>
            <a className="topo__link" href="#dudas"><span>Dudas</span></a>
            {cfg.giftcardsActivas && <a className="topo__link" href="/gift-cards"><span>Gift cards</span></a>}
          </nav>
          <a className="botao botao--p topo__cta" href="/reservar">
            <span>Reservar <span className="so-desk">turno</span></span>
            <Seta />
          </a>
          <button className="topo__abre so-cel" type="button" aria-expanded="false" aria-controls="menu" aria-label="Abrir el menú">
            <span></span><span></span>
          </button>
        </div>
      </header>

      <div className="menu so-cel" id="menu" hidden>
        <nav className="menu__lista" aria-label="Secciones">
          <a className="menu__link" href="#tratamientos">Tratamientos</a>
          <a className="menu__link" href="#profesional">Quién te atiende</a>
          <a className="menu__link" href="#dudas">Dudas</a>
          {cfg.giftcardsActivas && <a className="menu__link" href="/gift-cards">Gift cards</a>}
          <a className="menu__link marca-letra" href="/reservar">reservar</a>
        </nav>
      </div>

      <main>
        {/* ───────── hero: el nombre detrás de ella ───────── */}
        <section className="hero" id="inicio" data-cena>
          <div className="hero__painel">
            <div className="hero__nome" aria-hidden="true">
              <span className="hero__metade hero__metade--a"><span className="hero__letras">{mitadA}</span></span>
              <span className="hero__metade hero__metade--b"><span className="hero__letras">{mitadB}</span></span>
            </div>
            <img
              className="hero__foto"
              src="/img/hero.webp"
              srcSet="/img/hero-960.webp 960w, /img/hero.webp 1536w"
              sizes="(max-width: 899px) 170vw, 76vw"
              width={1536}
              height={1024}
              alt="Mujer con musculosa blanca, ojos cerrados y rostro levantado, de piel limpia y luminosa"
              fetchPriority="high"
              decoding="async"
            />
            <div className="hero__nevoa" aria-hidden="true"></div>

            <h1 className="hero__h1" data-hero="h1">Dermatocosmiatría para el cuidado de tu&nbsp;piel.</h1>

            <div className="hero__pe">
              <p className="hero__p" data-hero="sobe">Tratamientos faciales, corporales y capilares, pensados para tu piel y con seguimiento.</p>
              <div className="hero__acoes" data-hero="sobe">
                <a className="botao" href="/reservar">
                  <span>Reservar turno</span>
                  <Seta />
                </a>
                <a className="fio-link hero__link" href="#tratamientos">Ver tratamientos</a>
              </div>
              <p className="hero__prova pequeno" data-hero="sobe"><span>Reservá online en menos de un minuto.</span></p>
            </div>

            {destacado && (
              <a
                className="hero__card"
                href={reservar(destacado.id)}
                data-hero="card"
                aria-label={`${destacado.nombre}: ${formatDuracion(destacado.duracionMin)}, ${formatPrecio(destacado.precio)}. Reservar`}
              >
                <span className="hero__card-foto"><img src="/img/maos-520.webp" alt="" width={520} height={650} loading="eager" decoding="async" /></span>
                <span className="hero__card-txt">
                  <span className="hero__card-tags"><span className="etiqueta">{destacado.categoria === "Faciales" ? "Facial" : destacado.categoria}</span></span>
                  <span className="hero__card-nome">{destacado.nombre}</span>
                  <span className="hero__card-meta">{formatDuracion(destacado.duracionMin)} · {formatPrecio(destacado.precio)}</span>
                </span>
                <Mais />
              </a>
            )}
          </div>
        </section>

        {/* ───────── manifiesto ───────── */}
        <section className="secao manifesto" id="manifesto">
          <div className="manifesto__fundo marca-letra" aria-hidden="true" data-desliza="-1"><span>skincare</span></div>
          <div className="miolo">
            <p className="manifesto__frase" data-palavras>
              Tal vez el nuevo lujo
              <span className="chip" data-chip><img src="/img/area-rosto-440.webp" alt="" width={440} height={587} loading="lazy" decoding="async" /></span>
              no sea la piel perfecta, sino una piel
              <span className="chip" data-chip><img src="/img/maos-520.webp" alt="" width={520} height={650} loading="lazy" decoding="async" /></span>
              cuidada, escuchada
              <span className="chip" data-chip><img src="/img/macro-rosto-720.webp" alt="" width={720} height={480} loading="lazy" decoding="async" /></span>
              <span className="marca-letra manifesto__marca">y saludable.</span>
            </p>
            <ul className="manifesto__pe">
              <li data-entra><strong>Evaluación personalizada</strong><span>Antes de cada tratamiento se mira tu tipo de piel y lo que necesita.</span></li>
              <li data-entra><strong>Protocolos a medida</strong><span>Cada sesión se adapta a tu piel, no a la piel de todo el mundo.</span></li>
              <li data-entra><strong>Seguimiento</strong><span>Te vas con indicaciones para cuidar tu piel en casa.</span></li>
            </ul>
          </div>
        </section>

        {/* ───────── bento ───────── */}
        <section className="secao bento" id="cuidado">
          <div className="miolo">
            <header className="cab">
              <h2 className="titulo" data-palavras>Cuidado que <span className="marca-letra">se nota.</span></h2>
              <p className="corpo" data-entra>Lo que cambia cuando el tratamiento se piensa para tu piel: técnica, constancia y un plan que se ajusta sesión a sesión.</p>
            </header>

            <div className="bento__grade">
              {protocolo && (
                <article className="foto foto--pe bento__a">
                  <img src="/img/maos.webp" srcSet="/img/maos-520.webp 520w, /img/maos.webp 900w" sizes="(max-width: 899px) 92vw, 400px" alt="Profesional con guantes aplica una máscara de arcilla en el rostro de una clienta" width={900} height={1125} loading="lazy" decoding="async" />
                  <Nevoa foto="maos" />
                  <div className="foto__sobre cartao">
                    <span className="etiqueta">Tratamiento {protocolo.categoria === "Faciales" ? "facial" : protocolo.categoria.toLowerCase()}</span>
                    <div className="cartao__pe" data-vidro="18 170">
                      <h3 className="cartao__nome">{protocolo.nombre}</h3>
                      {protocolo.descripcion && <p className="cartao__desc">{protocolo.descripcion}</p>}
                      <div className="cartao__linha">
                        <ul className="cartao__dados">
                          <li><IconoReloj />{formatDuracion(protocolo.duracionMin)}</li>
                          <li><IconoPrecio />{formatPrecio(protocolo.precio)}</li>
                        </ul>
                        <a className="botao botao--p cartao__botao" href={reservar(protocolo.id)}>
                          <span>Reservar</span>
                          <Seta cruz />
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              )}

              <article className="foto foto--pe foto--legenda bento__b" style={{ "--foco": "30% 40%" } as React.CSSProperties}>
                <img src="/img/macro-rosto.webp" srcSet="/img/macro-rosto-720.webp 720w, /img/macro-rosto.webp 1280w" sizes="(max-width: 899px) 92vw, 500px" alt="Primer plano de piel con brillo natural en el pómulo" width={1280} height={853} loading="lazy" decoding="async" />
                <Nevoa foto="macro-rosto" />
                <div className="foto__sobre palavra">
                  <p className="palavra__nome marca-letra">hidratación</p>
                  <p className="palavra__txt" data-vidro="12 100">Hidratación intensiva para pieles secas, deshidratadas o apagadas.</p>
                </div>
              </article>

              {cfg.giftcardsActivas ? (
                <article className="bento__c nota" data-entra>
                  <p className="nota__etiqueta">Gift cards</p>
                  <p className="nota__titulo">Regalá bienestar</p>
                  <p className="nota__texto">Un monto de {formatPrecio(cfg.giftcardMonto)} o el tratamiento que elijas. Llega por mail, lista para regalar.</p>
                  <a className="botao botao--p botao--claro" href="/gift-cards"><span>Regalar</span><Seta /></a>
                </article>
              ) : (
                <article className="bento__c nota" data-entra>
                  <p className="nota__etiqueta">Turnos online</p>
                  <p className="nota__titulo">En un minuto</p>
                  <p className="nota__texto">Sin llamadas ni esperar respuestas: elegís tratamiento, día y horario.</p>
                  <a className="botao botao--p botao--claro" href="/reservar"><span>Reservar</span><Seta /></a>
                </article>
              )}

              <article className="foto foto--pe foto--legenda bento__d" style={{ "--foco": "50% 62%" } as React.CSSProperties}>
                <img src="/img/macro-labios.webp" alt="Primer plano de labios y mentón con pecas" width={800} height={800} loading="lazy" decoding="async" />
                <Nevoa foto="macro-labios" />
                <div className="foto__sobre palavra palavra--p">
                  <p className="palavra__nome marca-letra">calma</p>
                  <p className="palavra__txt" data-vidro="12 100">Protocolos suaves para piel sensible y con rosácea.</p>
                </div>
              </article>

              <article className="foto foto--pe foto--legenda bento__e" style={{ "--foco": "50% 40%" } as React.CSSProperties}>
                <img src="/img/macro-ombro.webp" srcSet="/img/macro-ombro-440.webp 440w, /img/macro-ombro.webp 696w" sizes="(max-width: 899px) 46vw, 500px" alt="Piel de la espalda con gotas de bruma" width={696} height={729} loading="lazy" decoding="async" />
                <Nevoa foto="macro-ombro" />
                <div className="foto__sobre palavra">
                  <p className="palavra__nome marca-letra">firmeza</p>
                  <p className="palavra__txt" data-vidro="12 100">Modelación, ondas rusas y tonificación para el cuerpo.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ───────── tratamientos: pestañas por área ───────── */}
        {areas.length > 0 && (
          <section className="secao tratamentos" id="tratamientos">
            <div className="miolo">
              <header className="cab">
                <h2 className="titulo" data-palavras>¿Por dónde querés <span className="marca-letra">empezar?</span></h2>
                <p className="corpo" data-entra>
                  {sinCombos} tratamientos{areas.some((a) => a.categoria === CATEGORIA_COMBOS) ? " y combos" : ""}. Elegí el área y tocá un tratamiento para reservar tu turno online.
                </p>
              </header>

              <div className="trat">
                <div className="trat__cards" role="tablist" aria-label="Áreas de tratamiento" data-n={areas.length}>
                  {areas.map((a, i) => (
                    <button
                      key={a.id}
                      className={`trat__card foto${i === 0 ? " is-ativo" : ""}`}
                      type="button"
                      role="tab"
                      id={`aba-${a.id}`}
                      aria-selected={i === 0}
                      aria-controls={`painel-${a.id}`}
                      tabIndex={i === 0 ? 0 : -1}
                      style={{ "--foco": a.foco } as React.CSSProperties}
                    >
                      <img
                        src={`/img/${a.foto}.webp`}
                        srcSet={CHICA[a.foto] ? `/img/${a.foto}-${CHICA[a.foto]}.webp ${CHICA[a.foto]}w, /img/${a.foto}.webp 800w` : undefined}
                        sizes="(max-width: 899px) 60vw, 330px"
                        alt={a.alt}
                        width={800}
                        height={1067}
                        loading="lazy"
                        decoding="async"
                      />
                      <Nevoa foto={a.foto} />
                      <span className="foto__sobre trat__rotulo">
                        <span className="trat__area marca-letra" data-vidro="14 150">{a.rotulo}</span>
                        <span className="trat__conta">{a.categoria === CATEGORIA_COMBOS ? `${a.items.length} ${a.items.length === 1 ? "combo" : "combos"}` : contar(a.items.length)}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="trat__lista" data-entra>
                  <div className="trat__paineis">
                    {areas.map((a, i) => (
                      <div
                        key={a.id}
                        className={`trat__painel${i === 0 ? " is-ativo" : ""}`}
                        role="tabpanel"
                        id={`painel-${a.id}`}
                        aria-labelledby={`aba-${a.id}`}
                        inert={i !== 0}
                      >
                        <ul className="trat__itens">
                          {a.items.map((s) => (
                            <li key={s.id}>
                              <a className="trat__linha" href={reservar(s.id)}>
                                <span className="trat__nome">
                                  {s.nombre}
                                  {s.esCombo && s.incluye.length > 0 && <span className="trat__combo">{textoIncluye(s)}</span>}
                                </span>
                                <span className="trat__meta">{formatDuracion(s.duracionMin)}</span>
                                <span className="trat__preco">{formatPrecio(s.precio)}</span>
                                <span className="trat__ir" aria-hidden="true"><IconoFlechaChica /></span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="trat__rodape">
                    <p className="pequeno">{conSena ? "Reservás online y confirmás con una seña por WhatsApp." : "Reservás online y te llega la confirmación por mail."}</p>
                    <a className="botao botao--p" href="/reservar"><span>Reservar turno</span><Seta /></a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ───────── panel: cada etapa de la piel ───────── */}
        <section className="madura" id="cada-etapa" data-cena>
          <div className="madura__painel foto" style={{ "--foco": "78% 30%" } as React.CSSProperties}>
            <img src="/img/madura.webp" srcSet="/img/madura-900.webp 900w, /img/madura.webp 1536w" sizes="100vw" alt="Mujer de cabello corto y canoso, con los ojos cerrados y el rostro al sol" width={1536} height={1024} loading="lazy" decoding="async" />
            <Nevoa foto="madura" />
            <div className="foto__sobre madura__sobre">
              <p className="madura__num" aria-hidden="true" data-entra>50<span>+</span></p>
              <div className="madura__txt">
                <h2 className="madura__titulo" data-palavras>La piel más bonita no es la perfecta.</h2>
                <p className="madura__p" data-entra>Cada etapa de la piel pide otro cuidado. Con los años cambian el colágeno, la firmeza y las manchas: el tratamiento se arma según tu piel y tu edad.</p>
                <a className="botao botao--claro" href="#tratamientos" data-entra><span>Ver tratamientos faciales</span><Seta /></a>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── el espacio ───────── */}
        <section className="secao clinica" id="clinica">
          <div className="miolo">
            <header className="cab">
              <h2 className="titulo" data-palavras>Menos estrés, <span className="marca-letra">más skincare.</span></h2>
              <p className="corpo" data-entra>Atención personalizada y con turno: no hay esperas ni sala compartida. El tiempo de la sesión es solo tuyo.</p>
            </header>
          </div>
          <div className="clinica__janela" data-trilho>
            <div className="clinica__trilho">
              {[
                { foto: "clinica-recepcao", chica: 720, l: true, alt: "Recepción con mostrador de madera clara, sillón y luz natural", leyenda: "Recepción" },
                { foto: "clinica-sala", chica: 520, l: false, alt: "Gabinete con camilla, espejo redondo y cortina liviana", leyenda: "Gabinete" },
                { foto: "clinica-cuidado", chica: 720, l: true, alt: "Profesional ajusta la lupa sobre una clienta recostada en la camilla", leyenda: "Con turno, sin apuro" },
                { foto: "clinica-detalhe", chica: 520, l: false, alt: "Repisa de piedra con frascos, arcilla y toallas dobladas", leyenda: "Lo que va en tu piel" },
                { foto: "clinica-espera", chica: 520, l: false, alt: "Rincón de espera con sofá curvo, mesa de piedra y una planta", leyenda: "Sala de espera" },
              ].map((f) => (
                <figure key={f.foto} className={`clinica__item clinica__item--${f.l ? "l" : "p"}`}>
                  <div className="foto">
                    <img
                      src={`/img/${f.foto}.webp`}
                      srcSet={`/img/${f.foto}-${f.chica}.webp ${f.chica}w, /img/${f.foto}.webp ${f.l ? 1280 : 900}w`}
                      sizes={f.l ? "(max-width: 899px) 78vw, 620px" : "(max-width: 899px) 78vw, 360px"}
                      alt={f.alt}
                      width={f.l ? 1280 : 900}
                      height={f.l ? 853 : 1125}
                      loading="lazy"
                      decoding="async"
                    />
                    <Nevoa foto={f.foto} />
                  </div>
                  <figcaption>{f.leyenda}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── quién te atiende ───────── */}
        <section className="secao equipe" id="profesional">
          <div className="miolo">
            <header className="cab">
              <h2 className="titulo" data-palavras>Quién te <span className="marca-letra">cuida.</span></h2>
              <p className="corpo" data-entra>Te atiende siempre la misma profesional, de la evaluación al seguimiento.</p>
            </header>
            <div className="equipe__solo">
              <article className="foto equipe__card" style={{ "--foco": "50% 22%" } as React.CSSProperties}>
                <img src="/img/equipe-1.webp" srcSet="/img/equipe-1-440.webp 440w, /img/equipe-1.webp 800w" sizes="(max-width: 899px) 92vw, 480px" alt={`Retrato de ${profesional}`} width={800} height={1000} loading="lazy" decoding="async" />
                <Nevoa foto="equipe-1" />
              </article>
              <div className="equipe__texto">
                <p className="equipe__papel" data-entra>Cosmetóloga · Dermatocosmiatría</p>
                <h3 className="equipe__nome" data-palavras>{profesional}</h3>
                <p className="corpo equipe__sobre" data-entra>
                  {cfg.sobreMi || "Evaluación, tratamiento y seguimiento con la misma persona, que conoce tu piel y su historia. Cada protocolo se ajusta a lo que tu piel necesita en cada momento."}
                </p>
                <div className="equipe__acoes" data-entra>
                  <a className="botao" href="/reservar"><span>Reservar con {profesional.split(" ")[0]}</span><Seta /></a>
                  {cfg.instagram && <a className="fio-link" href={linkInstagram(cfg.instagram)} target="_blank" rel="noopener">Ver su Instagram</a>}
                </div>
              </div>
            </div>
            {cfg.videoUrl && (
              <div className="equipe__video" data-entra>
                <VideoPresentacion url={cfg.videoUrl} />
              </div>
            )}
          </div>
        </section>

        {/* ───────── dudas ───────── */}
        <section className="secao duvidas" id="dudas">
          <div className="miolo duvidas__miolo">
            <header className="duvidas__cab">
              <h2 className="titulo" data-palavras>Antes de tu <span className="marca-letra">turno.</span></h2>
              <p className="corpo" data-entra>Las preguntas que más llegan. Si la tuya no está acá, escribinos.</p>
              {zap && <a className="fio-link duvidas__link" href="#reservar" data-zap="¡Hola! Tengo una consulta." data-entra>Preguntar por WhatsApp</a>}
            </header>
            <div className="duvidas__lista">
              {dudas.map((d, i) => (
                <div className="duvida" data-entra key={d.p}>
                  <h3>
                    <button className="duvida__p" type="button" aria-expanded="false" aria-controls={`resp-${i}`} id={`perg-${i}`}>
                      <span>{d.p}</span>
                      <Mais />
                    </button>
                  </h3>
                  <div className="duvida__r" id={`resp-${i}`} role="region" aria-labelledby={`perg-${i}`}>
                    <div>{d.r.map((t) => <p key={t}>{t}</p>)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── cierre: reservar, datos y pie ───────── */}
        <section className="agendar" id="reservar" data-fecho data-cena>
          <div className="agendar__alto" aria-hidden="true">
            <div className="agendar__nome">
              <span className="agendar__metade agendar__metade--a" data-desliza="1" data-modo="chega"><span>HEALTHY</span></span>
              <span className="agendar__metade agendar__metade--b" data-desliza="-1" data-modo="chega"><span>SKIN</span></span>
            </div>
          </div>
          <div className="agendar__bloco">
            <img className="agendar__mulher" src="/img/entre.webp" alt="Mujer de cabello corto y musculosa marrón, riendo con los ojos cerrados" width={836} height={1405} loading="lazy" decoding="async" />
            <div className="agendar__cartao">
              <div className="agendar__chamada">
                <h2 className="agendar__titulo" data-palavras>Reservá tu turno <span className="marca-letra">online.</span></h2>
                <p className="corpo" data-entra>Sin llamadas ni esperar respuestas: elegís tratamiento, día y horario en menos de un minuto.</p>
                <div className="agendar__acoes" data-entra>
                  <a className="botao" href="/reservar"><span>Reservar turno</span><Seta /></a>
                  {zap && <a className="fio-link" href={`https://wa.me/${zap}`} data-zap="¡Hola! Quería hacer una consulta.">o escribinos por WhatsApp</a>}
                </div>
              </div>
              <dl className="agendar__dados">
                {cfg.direccion && (
                  <div data-entra>
                    <dt>Dirección</dt>
                    <dd><a className="fio-link" href={`https://maps.google.com/?q=${encodeURIComponent(cfg.direccion)}`} target="_blank" rel="noopener">{cfg.direccion}</a></dd>
                  </div>
                )}
                {horarios.length > 0 && (
                  <div data-entra>
                    <dt>Días de atención</dt>
                    <dd>{horarios.map((h, i) => <span key={h}>{i > 0 && <br />}{h}</span>)}</dd>
                  </div>
                )}
                {(zap || cfg.instagram || cfg.tiktok) && (
                <div data-entra>
                  <dt>Contacto</dt>
                  <dd>
                    {zap && <><a className="fio-link" href={`https://wa.me/${zap}`} data-zap="¡Hola! Quería hacer una consulta.">WhatsApp · {cfg.whatsapp}</a><br /></>}
                    {cfg.instagram && <><a className="fio-link" href={linkInstagram(cfg.instagram)} target="_blank" rel="noopener">Instagram</a><br /></>}
                    {cfg.tiktok && <a className="fio-link" href={linkTiktok(cfg.tiktok)} target="_blank" rel="noopener">TikTok</a>}
                  </dd>
                </div>
                )}
              </dl>
            </div>

            <footer className="rodape">
              <a className="rodape__marca marca-letra" href="#inicio" aria-label="MC Healthy Skin, volver al inicio">Healthy Skin</a>
              <nav className="rodape__menu" aria-label="Pie de página">
                <a className="fio-link" href="#tratamientos">Tratamientos</a>
                <a className="fio-link" href="#profesional">Quién te atiende</a>
                <a className="fio-link" href="#dudas">Dudas</a>
                {cfg.giftcardsActivas && <a className="fio-link" href="/gift-cards">Gift cards</a>}
                {cfg.instagram && <a className="fio-link" href={linkInstagram(cfg.instagram)} target="_blank" rel="noopener">Instagram</a>}
                {cfg.tiktok && <a className="fio-link" href={linkTiktok(cfg.tiktok)} target="_blank" rel="noopener">TikTok</a>}
              </nav>
              <p className="rodape__legal pequeno">© {anio} {cfg.nombreNegocio} · Dermatocosmiatría. {profesional}.</p>
            </footer>
          </div>
        </section>
      </main>
      <TonaMotion />
    </div>
  );
}
