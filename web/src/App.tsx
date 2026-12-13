import { useCallback, useEffect, useId, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Eye,
  HeartPulse,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Video,
  Youtube,
} from "lucide-react";
import { HeroElasti } from "./components/HeroElasti";
import { AdminPanel } from "./components/AdminPanel";
import { AtelierVideoSection } from "./components/AtelierVideoSection";
import { BrandStoryAndAlliances } from "./components/BrandStoryAndAlliances";
import { CartCheckoutModal } from "./components/CartCheckoutModal";
import { CompressionAndMeasureSection } from "./components/CompressionAndMeasureSection";
import { GuidedFinder, type NecesidadId } from "./components/GuidedFinder";
import { MeasureModal } from "./components/MeasureModal";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { ELASTIMEDIAS_FAQS } from "./data/seedCatalog";
import {
  buildWhatsAppUrl,
  fetchPublicCatalog,
  formatCOP,
  simularPagoAprobadoSandbox,
} from "./lib/cocoClient";
import type { Banner, CartItem, CategoriaProducto, Producto } from "./types";

type CatalogTab = "destacadas" | CategoriaProducto;

export function App() {
  const [view, setView] = useState<"store" | "admin">(() =>
    window.location.hash === "#/admin" ? "admin" : "store"
  );

  const [productos, setProductos] = useState<Producto[]>([]);
  const [, setBanners] = useState<Banner[]>([]);
  const [catalogTab, setCatalogTab] = useState<CatalogTab>("destacadas");
  const [presetNecesidad, setPresetNecesidad] = useState<{
    id: NecesidadId;
    seq: number;
  } | null>(null);

  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [measureProduct, setMeasureProduct] = useState<Producto | null>(null);
  const [detailProduct, setDetailProduct] = useState<Producto | null>(null);
  const [showFloatingWa, setShowFloatingWa] = useState(false);

  const [sandboxPago, setSandboxPago] = useState<{
    ref: string;
    amount: number;
    confirmed: boolean;
  } | null>(null);

  const catalogTabId = useId();

  const loadCatalog = useCallback(async () => {
    const data = await fetchPublicCatalog();
    setProductos(data.productos);
    setBanners(data.banners);
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    const onScroll = () => setShowFloatingWa(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("bold_sandbox") === "1" && params.get("ref")) {
      setSandboxPago({
        ref: params.get("ref")!,
        amount: Number(params.get("amount") || 0),
        confirmed: false,
      });
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setView(window.location.hash === "#/admin" ? "admin" : "store");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function openAdmin() {
    window.location.hash = "#/admin";
    setView("admin");
  }

  function backToStore() {
    window.location.hash = "";
    setView("store");
  }

  function triggerHook(id: NecesidadId) {
    setPresetNecesidad((prev) => ({ id, seq: (prev?.seq || 0) + 1 }));
    document.getElementById("buscador-clinico")?.scrollIntoView({ behavior: "smooth" });
  }

  function addToCart(producto: Producto, customTalla?: string) {
    const talla =
      customTalla || selectedSizes[producto.id] || producto.tallas_disponibles[0] || "M";
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.producto.id === producto.id && i.talla === talla
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], cantidad: next[idx].cantidad + 1 };
        return next;
      }
      return [...prev, { producto, talla, cantidad: 1 }];
    });
    setCartOpen(true);
  }

  function removeFromCart(productoId: string, talla: string) {
    setCart((prev) =>
      prev.filter((i) => !(i.producto.id === productoId && i.talla === talla))
    );
  }

  if (view === "admin") {
    return (
      <AdminPanel
        onBackToStore={backToStore}
        onCatalogUpdated={loadCatalog}
      />
    );
  }

  const allMedida = productos.filter((p) => p.linea === "a_medida");
  const productosMedidaVisibles =
    catalogTab === "destacadas"
      ? allMedida.filter((p) => p.destacado).slice(0, 4)
      : allMedida.filter((p) => p.categoria === catalogTab);

  const productosComerciales = productos.filter((p) => p.linea === "generica");
  const cartCount = cart.reduce((acc, i) => acc + i.cantidad, 0);

  return (
    <div className="em-surface-base min-h-screen overflow-x-clip">
      <a
        href="#contenido-principal"
        className="visually-hidden em-btn-action fixed left-4 top-4 z-50 rounded-full px-4 py-2 text-sm font-semibold"
      >
        Ir al contenido principal
      </a>

      <main id="contenido-principal" tabIndex={-1}>
        {sandboxPago && (
          <div className="mx-auto max-w-4xl px-4 pt-20">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/40 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-950/60 dark:text-amber-100">
              <div>
                <p className="font-bold">
                  Simulador Bold Sandbox · Ref: {sandboxPago.ref} ({formatCOP(sandboxPago.amount)})
                </p>
                <p className="text-xs opacity-85">
                  {sandboxPago.confirmed
                    ? "Pago aprobado en Sandbox y actualizado en Base El Coco."
                    : "Al conectar las llaves de Bold en Supabase, este paso redirige a la pasarela oficial."}
                </p>
              </div>
              {sandboxPago.confirmed ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white">
                  <CheckCircle2 className="h-4 w-4" /> Pago Aprobado
                </span>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await simularPagoAprobadoSandbox(sandboxPago.ref);
                    setSandboxPago({ ...sandboxPago, confirmed: true });
                  }}
                  className="em-btn-action rounded-xl px-4 py-2 text-xs font-bold"
                >
                  Simular Pago Aprobado
                </button>
              )}
            </div>
          </div>
        )}

        {/* 1. HERO */}
        <HeroElasti cartCount={cartCount} onOpenCart={() => setCartOpen(true)} onHook={triggerHook} />

        {/* 2. BANDA MENTA -> BLANCO: Orientación Clínica Directa (sin tarjetas duplicadas) */}
        <section className="em-band-mint py-14" aria-labelledby="finder-heading">
          <GuidedFinder
            productos={productos}
            presetNecesidad={presetNecesidad}
            onInspectProduct={(prod) => setDetailProduct(prod)}
            onScheduleMeasure={(prod) => setMeasureProduct(prod)}
            onAddCommercialToCart={(prod) => addToCart(prod)}
          />
        </section>

        {/* 3. BANDA BLANCO -> MENTA: Catálogo Personalizado a Medida */}
        <section id="catalogo-medida" className="em-band-white scroll-reveal py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="em-kicker-accent">
                  Medidas con compresión graduada
                </span>
                <h2 className="em-heading mt-2 text-3xl sm:text-4xl">
                  Línea Personalizada <em className="em-accent font-normal italic">a Medida</em>
                </h2>
                <p className="em-muted mt-2 max-w-xl text-sm leading-relaxed">
                  Prendas diseñadas y confeccionadas sobre tus medidas con gradiente de presión real para apoyar, prevenir y controlar enfermedades venosas, linfedema, manejo de cicatrices y recuperación postquirúrgica.
                </p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Categorías de prendas a medida"
              className="em-divider mt-8 flex overflow-x-auto border-b"
            >
              {(
                [
                  { id: "destacadas", label: "Más Solicitadas" },
                  { id: "medias_compresion", label: "Medias Vasculares" },
                  { id: "fajas", label: "Fajas Post-Op" },
                  { id: "ortesis", label: "Órtesis & Cicatrización" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  id={`${catalogTabId}-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={catalogTab === tab.id}
                  onClick={() => setCatalogTab(tab.id)}
                  className={`flex-none whitespace-nowrap px-5 py-3.5 text-sm font-semibold transition ${
                    catalogTab === tab.id
                      ? "em-accent"
                      : "em-muted hover:text-[var(--em-ink)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div
              role="tabpanel"
              aria-labelledby={`${catalogTabId}-${catalogTab}`}
              className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {productosMedidaVisibles.map((prod) => (
                <article
                  key={prod.id}
                  className="em-card em-card-interactive flex flex-col justify-between rounded-3xl p-4"
                >
                  <div>
                    {prod.imagen_url ? (
                      <button
                        type="button"
                        onClick={() => setDetailProduct(prod)}
                        aria-label={`Ver detalle clínico de ${prod.nombre}`}
                        className="em-card-soft group mb-4 block w-full overflow-hidden rounded-2xl"
                      >
                        <img
                          src={prod.imagen_url}
                          alt={prod.nombre}
                          width={420}
                          height={360}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[4/3] w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                        />
                      </button>
                    ) : (
                      <div className="em-card-soft mb-4 flex aspect-[4/3] items-center justify-center rounded-2xl border-dashed">
                        <HeartPulse className="em-accent h-8 w-8" />
                      </div>
                    )}

                    <span className="em-tag inline-block rounded-full px-3 py-0.5 text-[11px] font-semibold">
                      {prod.codigo_anatomico || "A Medida"}
                    </span>

                    <h3 className="em-ink mt-2.5 text-base font-bold leading-snug">
                      {prod.nombre}
                    </h3>

                    <p className="em-muted mt-1.5 line-clamp-2 text-xs leading-relaxed">
                      {prod.descripcion_corta}
                    </p>
                  </div>

                  <div className="em-divider mt-4 border-t pt-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="em-muted text-[11px]">{prod.tiempo_entrega}</span>
                      <span className="em-ink font-display text-lg font-medium">
                        {prod.precio_cop > 0 ? (
                          <>
                            <span className="em-muted mr-1 font-sans text-[11px] font-normal">
                              Desde
                            </span>
                            {formatCOP(prod.precio_cop)}
                          </>
                        ) : (
                          <span className="em-accent font-sans text-xs font-semibold">
                            Según fórmula
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="mt-3.5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailProduct(prod)}
                        className="em-btn-outline inline-flex min-h-10 items-center justify-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Ficha
                      </button>
                      <button
                        type="button"
                        onClick={() => setMeasureProduct(prod)}
                        className="em-btn-action flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold"
                      >
                        <CalendarCheck className="h-3.5 w-3.5" />
                        Agendar
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. BANDA MENTA -> BLANCO: Taller 4 Pasos + Tutoriales "¿Cómo ponerlas?" */}
        <AtelierVideoSection />

        {/* 5. BANDA BLANCO -> MENTA: Ingeniería mmHg + Guía Anatómica */}
        <CompressionAndMeasureSection />

        {/* 6. BANDA MENTA -> BLANCO: Nuestro Oficio, Misión, Visión, Valores & Alianzas */}
        <BrandStoryAndAlliances />

        {/* 7. BANDA BLANCO -> MENTA: Línea Comercial por Talla (Pago Online Bold) */}
        <section id="catalogo-comercial" className="em-band-white scroll-reveal py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="em-kicker-accent">
                  Despacho Inmediato · Pago en Línea Bold
                </span>
                <h2 className="em-heading mt-2 text-3xl sm:text-4xl">
                  Línea Comercial <em className="em-accent font-normal italic">por Talla</em>
                </h2>
                <p className="em-muted mt-2 max-w-xl text-sm leading-relaxed">
                  Compresión preventiva para descanso diario y viajes sin fórmula médica. Envío en 1 a 2 días hábiles con PSE, Nequi o tarjetas.
                </p>
              </div>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {productosComerciales.map((prod) => {
                const tallaActual =
                  selectedSizes[prod.id] || prod.tallas_disponibles[0] || "M";
                return (
                  <article
                    key={prod.id}
                    className="em-card em-card-interactive flex flex-col justify-between rounded-3xl p-5"
                  >
                    <div>
                      {prod.imagen_url && (
                        <button
                          type="button"
                          onClick={() => setDetailProduct(prod)}
                          aria-label={`Ver detalle de ${prod.nombre}`}
                          className="em-card-soft group mb-4 block w-full overflow-hidden rounded-2xl"
                        >
                          <img
                            src={prod.imagen_url}
                            alt={prod.nombre}
                            width={420}
                            height={360}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[4/3] w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                          />
                        </button>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <span className="em-tag rounded-full px-3 py-1 text-xs font-semibold">
                          {prod.tiempo_entrega}
                        </span>
                        <span className="em-muted font-mono text-xs">{prod.sku}</span>
                      </div>
                      <h3 className="em-ink mt-3 text-lg font-bold">
                        {prod.nombre}
                      </h3>
                      <p className="em-muted mt-1.5 text-sm leading-relaxed">
                        {prod.descripcion_corta}
                      </p>

                      <div className="mt-4">
                        <span className="em-ink-soft mb-2 block text-xs font-semibold">
                          Selecciona tu talla:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {prod.tallas_disponibles.map((talla) => (
                            <button
                              key={talla}
                              type="button"
                              onClick={() =>
                                setSelectedSizes((prev) => ({
                                  ...prev,
                                  [prod.id]: talla,
                                }))
                              }
                              aria-pressed={tallaActual === talla}
                              className={`min-h-10 min-w-11 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                tallaActual === talla
                                  ? "em-btn-action"
                                  : "em-btn-outline"
                              }`}
                            >
                              {talla}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="em-divider mt-5 border-t pt-4">
                      <div className="flex items-baseline justify-between">
                        <span className="em-muted text-xs">Precio unitario</span>
                        <span className="em-ink font-display text-2xl font-medium">
                          {formatCOP(prod.precio_cop)}
                        </span>
                      </div>
                      <div className="mt-3.5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailProduct(prod)}
                          className="em-btn-outline inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Detalle
                        </button>
                        <button
                          type="button"
                          onClick={() => addToCart(prod)}
                          className="em-btn-action flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          Agregar (Talla {tallaActual})
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. BANDA MENTA -> DIFUMINADO AL CIERRE: Certeza + FAQs reales */}
        <section
          id="preguntas-frecuentes"
          aria-labelledby="faq-heading"
          className="elasti-accordion em-band-faq scroll-reveal pb-28 pt-20"
        >
          <div className="mx-auto max-w-6xl space-y-16 px-4 sm:px-6">
            <div className="grid gap-5 md:grid-cols-3">
              <div className="em-card rounded-3xl p-6">
                <div className="em-tag inline-flex h-11 w-11 items-center justify-center rounded-2xl">
                  <Video className="h-5 w-5" />
                </div>
                <h2 className="em-ink mt-4 font-sans text-base font-bold">
                  Toma sin costo en Comedal
                </h2>
                <p className="em-muted mt-1.5 text-xs leading-relaxed">
                  En nuestra sede no pagas por la toma de medidas. También ofrecemos domicilio accesible o guía en vivo por videollamada.
                </p>
              </div>
              <div className="em-card rounded-3xl p-6">
                <div className="em-tag inline-flex h-11 w-11 items-center justify-center rounded-2xl">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <h2 className="em-ink mt-4 font-sans text-base font-bold">
                  Revisión de fórmula sin costo
                </h2>
                <p className="em-muted mt-1.5 text-xs leading-relaxed">
                  Envíanos tu orden médica por WhatsApp para validar el gradiente exacto antes de iniciar tu confección.
                </p>
              </div>
              <div className="em-card rounded-3xl p-6">
                <div className="em-tag inline-flex h-11 w-11 items-center justify-center rounded-2xl">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h2 className="em-ink mt-4 font-sans text-base font-bold">
                  +25 años de respaldo clínico
                </h2>
                <p className="em-muted mt-1.5 text-xs leading-relaxed">
                  Trayectoria comprobada con pacientes particulares, convenios Magisterio, Universidad de Antioquia y protección Ley 1581.
                </p>
              </div>
            </div>

            <div className="mx-auto max-w-4xl">
              <div className="text-center">
                <span className="em-kicker-accent">
                  Preguntas Frecuentes
                </span>
                <h2
                  id="faq-heading"
                  className="em-heading mt-2 text-3xl sm:text-4xl"
                >
                  Dudas habituales <em className="em-accent font-normal italic">antes de agendar</em>
                </h2>
              </div>

              <div className="mt-10 space-y-3">
                {ELASTIMEDIAS_FAQS.map((faq) => (
                  <details
                    key={faq.pregunta}
                    className="em-card rounded-2xl px-6 py-4"
                  >
                    <summary className="em-ink text-sm font-semibold sm:text-base">
                      {faq.pregunta}
                    </summary>
                    <div className="em-muted pt-3 text-sm leading-relaxed">
                      <p>{faq.respuesta}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 9. CIERRE FINAL & EDIFICIO COMEDAL */}
        <section
          id="ubicacion"
          className="relative isolate -mt-px overflow-hidden bg-[#0d343e] py-24 text-white"
          style={{
            background:
              "linear-gradient(180deg, #0d343e 0%, rgba(13, 52, 62, 0) 140px), radial-gradient(90% 70% at 75% 40%, #1b5563 0%, #0f3a44 48%, #082128 100%)",
          }}
        >
          <span
            aria-hidden
            className="font-display pointer-events-none absolute -bottom-[0.22em] right-[-0.03em] -z-10 select-none text-[clamp(10rem,28vw,24rem)] leading-none text-white/[0.04]"
          >
            em
          </span>

          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-2 md:items-center">
            <div className="space-y-4">
              <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[#a9cdd9]">
                Consultorio &amp; Taller Propio
              </span>
              <h2 className="font-display text-3xl font-normal tracking-tight text-white sm:text-4xl">
                Visítanos en el <em className="font-normal italic text-[#a9cdd9]">Edificio Comedal</em>
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-[#c7d8dd]">
                Fácil acceso en La Candelaria con parqueadero cercano. Atendemos pacientes particulares y convenios institucionales.
              </p>
              <ul className="space-y-3 pt-2 text-sm text-[#e6f1f4]">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#a9cdd9]" />
                  <span>
                    Edificio Comedal, Cra. 46 # 54-14, Consultorio 1501 · Medellín, Antioquia{" "}
                    <a
                      href="https://maps.google.com/?q=Edificio+Comedal+Cra+46+54-14+Medellin"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-1 inline-flex items-center gap-1 font-semibold text-[#a9cdd9] underline-offset-2 hover:underline"
                    >
                      Cómo llegar <ExternalLink className="h-3 w-3" />
                    </a>
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#a9cdd9]" />
                  <span>+57 304 388 0108 / +57 317 646 9719 · elastimedias@hotmail.com</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#a9cdd9]" />
                  <span>
                    Lun–Jue: 8:00 a.m. – 12:00 m. y 1:00 p.m. – 5:00 p.m. · Vie: 8:00 a.m. – 12:00 m. y 1:00 p.m. – 3:30 p.m. · Sáb: solo entregas, 9:00 a.m. – 12:00 p.m.
                  </span>
                </li>
              </ul>

              {/* Redes sociales oficiales */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="https://www.instagram.com/elastimedias/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram de Elastimedias"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#d6e7ec] transition hover:bg-white/15"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  @elastimedias
                </a>
                <a
                  href="https://www.youtube.com/@Elastimedias"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube de Elastimedias"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#d6e7ec] transition hover:bg-white/15"
                >
                  <Youtube className="h-3.5 w-3.5" />
                  YouTube
                </a>
                <a
                  href="https://web.facebook.com/Elastimedias-101197861534706/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook de Elastimedias"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#d6e7ec] transition hover:bg-white/15"
                >
                  Facebook
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-white/[0.06] p-7 backdrop-blur-md">
              <div>
                <h3 className="font-display text-2xl font-normal text-white">
                  ¿Listo para dar el <em className="italic text-[#a9cdd9]">siguiente paso</em>?
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#c7d8dd]">
                  Envíanos tu fórmula por WhatsApp o inicia el diagnóstico guiado para agendar tu toma de medidas hoy mismo.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={buildWhatsAppUrl("Hola Elastimedias, quiero asesoría para agendar mi toma de medidas o enviar mi fórmula médica.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-[#082128] shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-400"
                >
                  <MessageCircle className="h-4 w-4" />
                  Hablar por WhatsApp
                </a>
                <a
                  href="#buscador-clinico"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <CreditCard className="h-4 w-4" />
                  Ir al diagnóstico
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#06181e] px-4 py-6 text-xs text-[#9eb4bb]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 sm:pr-48">
          <p>
            &copy; {new Date().getFullYear()} Elastimedias Ltda. (NIT 811.038.294) · Ley 1581 de 2012.
          </p>
          <button
            type="button"
            onClick={openAdmin}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#cfe0e6] transition hover:bg-white/15"
          >
            <Lock className="h-3.5 w-3.5" />
            Panel Admin
          </button>
        </div>
      </footer>

      <a
        href={buildWhatsAppUrl("Hola Elastimedias, quiero asesoría sobre sus prendas de compresión médica.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Asesoría directa por WhatsApp"
        className={`fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-xl transition-all duration-300 hover:bg-emerald-500 ${
          showFloatingWa
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">Asesoría WhatsApp</span>
      </a>

      <ProductDetailModal
        producto={detailProduct}
        onClose={() => setDetailProduct(null)}
        onScheduleMeasure={(prod) => setMeasureProduct(prod)}
        onAddToCart={(prod, talla) => addToCart(prod, talla)}
      />

      <MeasureModal
        producto={measureProduct}
        onClose={() => setMeasureProduct(null)}
      />

      <CartCheckoutModal
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onRemoveItem={removeFromCart}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}

export default App;
