import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  HeartPulse,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Video,
} from "lucide-react";
import { AdminPanel } from "./components/AdminPanel";
import { AtelierVideoSection } from "./components/AtelierVideoSection";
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
  const [banners, setBanners] = useState<Banner[]>([]);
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

  const [sandboxPago, setSandboxPago] = useState<{
    ref: string;
    amount: number;
    confirmed: boolean;
  } | null>(null);

  const headerRef = useRef<HTMLElement>(null);
  const catalogTabId = useId();

  const loadCatalog = useCallback(async () => {
    const data = await fetchPublicCatalog();
    setProductos(data.productos);
    setBanners(data.banners);
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  // Fallback for scroll-state top-bar auto-hide when browser lacks container scroll-state queries
  useEffect(() => {
    if (CSS.supports("container-type", "scroll-state")) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const bar = headerRef.current;
      if (bar) {
        bar.classList.toggle("is-hidden", y > lastY && y > bar.offsetHeight + 40);
      }
      lastY = y;
    };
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
  const bannerPrincipal = banners[0];
  const cartCount = cart.reduce((acc, i) => acc + i.cantidad, 0);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900">
      <a
        href="#contenido-principal"
        className="visually-hidden fixed left-4 top-4 z-50 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white"
      >
        Ir al contenido principal
      </a>

      {/* Barra institucional superior estática (no apilada al header sticky) */}
      <div className="border-b border-stone-200 bg-slate-900 px-4 py-2 text-center text-[11px] tracking-wide text-stone-200">
        Edificio Comedal · Cra. 46 # 54-14, Cons. 1501 · Medellín &nbsp;|&nbsp; Aliados FOMAG &amp; UdeA &nbsp;|&nbsp; +23 años
      </div>

      {/* Header compacto auto-ocultable al bajar */}
      <header
        ref={headerRef}
        className="top-bar border-b border-stone-200/90 bg-white/95 backdrop-blur"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a href="#" className="flex items-center gap-3">
            <img
              src="/images/catalog/logo-elastimedias.webp"
              alt="Elastimedias — Medias de Compresión y Fajas Médicas"
              width={132}
              height={42}
              className="h-9 w-auto object-contain sm:h-10"
            />
          </a>

          <nav aria-label="Navegación principal" className="hidden items-center gap-7 text-sm font-semibold text-slate-700 lg:flex">
            <a href="#buscador-clinico" className="hover:text-teal-800">
              Diagnóstico
            </a>
            <a href="#catalogo-medida" className="hover:text-teal-800">
              A Medida
            </a>
            <a href="#como-medirte" className="hover:text-teal-800">
              mmHg &amp; Medidas
            </a>
            <a href="#catalogo-comercial" className="hover:text-teal-800">
              Línea Comercial
            </a>
            <a href="#preguntas-frecuentes" className="hover:text-teal-800">
              FAQs
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir carrito (${cartCount} productos)`}
              className="relative inline-flex min-h-11 items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-stone-50"
            >
              <ShoppingBag className="h-4 w-4 text-teal-800" />
              <span className="hidden sm:inline">Carrito</span>
              {cartCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-700 px-1.5 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <a
              href={buildWhatsAppUrl("Hola Elastimedias, quiero asesoría sobre sus prendas de compresión médica.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main id="contenido-principal" tabIndex={-1}>
        {/* Simulador Sandbox Bold si viene de checkout */}
        {sandboxPago && (
          <div className="mx-auto mt-4 max-w-4xl px-4">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <div>
                <p className="font-bold">
                  Simulador Bold Sandbox · Ref: {sandboxPago.ref} ({formatCOP(sandboxPago.amount)})
                </p>
                <p className="text-xs text-amber-800">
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
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  Simular Pago Aprobado
                </button>
              )}
            </div>
          </div>
        )}

        {/* 1. HERO EDITORIAL AWWWARDS (Alto contraste, aire visual, hook psicológico) */}
        <section className="border-b border-stone-200 bg-gradient-to-b from-[#F3EFEA] via-[#FAF8F5] to-[#FAF8F5]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-800/15 bg-white px-3.5 py-1.5 text-xs font-bold text-teal-900 shadow-xs">
                <Award className="h-4 w-4 text-teal-700" />
                +23 años de precisión clínica en Medellín
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                No compres compresión al azar.{" "}
                <span className="font-editorial font-semibold italic text-teal-800">
                  Tu cuerpo merece ajuste milimétrico.
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Una media genérica aprieta igual en todas partes y puede cortar tu circulación. Confeccionamos prendas médicas en <strong>Lycra Powernet (82/18)</strong> sobre tus medidas reales—o despachamos tu línea preventiva hoy.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#buscador-clinico"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-teal-800 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-900"
                >
                  <Sparkles className="h-4 w-4" />
                  Diagnosticar mi prenda (30 seg)
                </a>
                <a
                  href="#catalogo-medida"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 transition hover:bg-stone-100"
                >
                  Explorar catálogo
                  <ArrowRight className="h-4 w-4 text-teal-800" />
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-stone-300/70 pt-6 text-xs text-slate-600">
                <div>
                  <strong className="block text-sm font-extrabold text-slate-900">5–8 días hábiles</strong>
                  Confección a medida
                </div>
                <div>
                  <strong className="block text-sm font-extrabold text-slate-900">3 Modalidades</strong>
                  Comedal, Domicilio o Video
                </div>
                <div>
                  <strong className="block text-sm font-extrabold text-slate-900">FOMAG &amp; UdeA</strong>
                  Respaldo institucional
                </div>
              </div>
            </div>

            {/* Mosaico Editorial Limpio */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-7 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
                  <div className="relative">
                    <img
                      src={bannerPrincipal?.imagen_url || "/images/catalog/media-rodilla.webp"}
                      alt="Media de compresión médica Elastimedias con puntera abierta"
                      width={600}
                      height={750}
                      fetchPriority="high"
                      className="aspect-[4/5] w-full object-cover"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 p-3.5 backdrop-blur">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
                        AD · Vascular &amp; Venosa
                      </span>
                      <p className="mt-0.5 text-xs font-bold text-slate-900">
                        Gradiente real desde el tobillo · Puntera abierta
                      </p>
                    </div>
                  </div>
                </div>

                <div className="col-span-5 flex flex-col gap-4">
                  <div className="relative flex-1 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
                    <img
                      src="/images/catalog/faja-short-cargaderas.webp"
                      alt="Faja postquirúrgica short con cargaderas tiro alto Elastimedias"
                      width={400}
                      height={450}
                      className="h-full w-full object-cover object-top"
                    />
                    <div className="absolute inset-x-2.5 bottom-2.5 rounded-xl bg-white/95 px-3 py-2 backdrop-blur">
                      <span className="block text-[10px] font-bold uppercase text-teal-800">
                        Postquirúrgico
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        Fajas a Medida
                      </span>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-stone-200 bg-slate-900 p-5 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-teal-300">
                      Cero Riesgo al Comprar
                    </span>
                    <p className="mt-1.5 text-sm font-bold leading-snug">
                      Validamos tu fórmula médica antes de confeccionar.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Micro-Hooks Emocionales (Disparadores de intención inmediata) */}
          <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-500">
              ¿Qué te trajo hoy a Elastimedias? Elige tu situación:
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  {
                    id: "vascular",
                    hook: "“Siento piernas pesadas, calambres o tengo várices”",
                    cta: "Ver solución vascular",
                  },
                  {
                    id: "postop",
                    hook: "“Me operaron y busco una faja que no marque ni enrolle”",
                    cta: "Ver fajas post-op",
                  },
                  {
                    id: "ortesis",
                    hook: "“Tengo fórmula por linfedema, cicatriz o quemadura”",
                    cta: "Ver órtesis a medida",
                  },
                  {
                    id: "prevencion",
                    hook: "“Trabajo muchas horas de pie y quiero prevenir”",
                    cta: "Ver línea comercial",
                  },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => triggerHook(item.id)}
                  className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 text-left transition hover:border-teal-700 hover:shadow-sm"
                >
                  <span className="text-sm font-semibold leading-snug text-slate-800 group-hover:text-slate-950">
                    {item.hook}
                  </span>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-800">
                    {item.cta} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 2. ASISTENTE GUIADO PASO A PASO (1 pregunta por pantalla, cero saturación) */}
        <GuidedFinder
          productos={productos}
          presetNecesidad={presetNecesidad}
          onInspectProduct={(prod) => setDetailProduct(prod)}
          onScheduleMeasure={(prod) => setMeasureProduct(prod)}
          onAddCommercialToCart={(prod) => addToCart(prod)}
        />

        {/* 3. CATÁLOGO CURADO SIN SATURACIÓN (Pestañas por intención, 4 tarjetas por defecto) */}
        <section id="catalogo-medida" className="scroll-reveal mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-800">
                Catálogo Clínico Especializado
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Línea Personalizada a Medida
              </h2>
              <p className="mt-1 max-w-xl text-sm text-slate-600">
                Mostramos nuestras prendas organizadas por línea para que elijas con calma. Haz clic en cualquier prenda para ver su ficha clínica completa.
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Categorías de prendas a medida"
            className="mt-6 flex overflow-x-auto border-b border-stone-300"
          >
            {(
              [
                { id: "destacadas", label: "Más Solicitadas (4)" },
                { id: "medias_compresion", label: "Medias Vasculares (6)" },
                { id: "fajas", label: "Fajas Post-Op (2)" },
                { id: "ortesis", label: "Órtesis & Cicatrización (6)" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                id={`${catalogTabId}-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={catalogTab === tab.id}
                onClick={() => setCatalogTab(tab.id)}
                className={`flex-none whitespace-nowrap px-5 py-3 text-sm font-bold transition ${
                  catalogTab === tab.id
                    ? "text-teal-800"
                    : "text-slate-600 hover:text-slate-900"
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
                className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-xs transition hover:border-teal-600/40 hover:shadow-md"
              >
                <div>
                  {prod.imagen_url ? (
                    <button
                      type="button"
                      onClick={() => setDetailProduct(prod)}
                      aria-label={`Ver detalle clínico de ${prod.nombre}`}
                      className="group mb-3.5 block w-full overflow-hidden rounded-xl border border-stone-200 bg-[#FAF8F5]"
                    >
                      <img
                        src={prod.imagen_url}
                        alt={prod.nombre}
                        width={420}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                      />
                    </button>
                  ) : (
                    <div className="mb-3.5 flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-teal-200 bg-[#FAF8F5]">
                      <HeartPulse className="h-8 w-8 text-teal-700" />
                    </div>
                  )}

                  <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-900">
                    {prod.codigo_anatomico || "A Medida"}
                  </span>

                  <h3 className="mt-2.5 text-base font-extrabold text-slate-900">
                    {prod.nombre}
                  </h3>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {prod.descripcion_corta}
                  </p>
                </div>

                <div className="mt-4 border-t border-stone-100 pt-3.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] text-slate-500">{prod.tiempo_entrega}</span>
                    <span className="text-base font-extrabold text-slate-900">
                      {prod.precio_cop > 0 ? formatCOP(prod.precio_cop) : "Cotizar"}
                    </span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailProduct(prod)}
                      className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-stone-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Ficha
                    </button>
                    <button
                      type="button"
                      onClick={() => setMeasureProduct(prod)}
                      className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-3 py-2 text-xs font-bold text-white hover:bg-teal-900"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" />
                      Agendar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 4. VIDEO PANEO INTERACTIVO DEL ATELIER (V1) */}
        <AtelierVideoSection />

        {/* 5. ESCALA mmHg + COMPARATIVA PSICOLÓGICA + GUÍA ANATÓMICA */}
        <CompressionAndMeasureSection />

        {/* 5. LÍNEA COMERCIAL POR TALLA (Compra rápida con Bold) */}
        <section id="catalogo-comercial" className="scroll-reveal bg-[#FAF8F5] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-700">
                  Despacho Rápido &amp; Pago Online
                </span>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Línea Comercial por Talla (Pago con Bold)
                </h2>
                <p className="mt-1 max-w-xl text-sm text-slate-600">
                  Para prevención diaria, viajes y descanso venoso sin fórmula médica. Despacho en 1 a 2 días hábiles con PSE, Nequi o tarjetas.
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {productosComerciales.map((prod) => {
                const tallaActual =
                  selectedSizes[prod.id] || prod.tallas_disponibles[0] || "M";
                return (
                  <article
                    key={prod.id}
                    className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
                  >
                    <div>
                      {prod.imagen_url && (
                        <button
                          type="button"
                          onClick={() => setDetailProduct(prod)}
                          aria-label={`Ver detalle de ${prod.nombre}`}
                          className="group mb-4 block w-full overflow-hidden rounded-xl border border-stone-200 bg-[#FAF8F5]"
                        >
                          <img
                            src={prod.imagen_url}
                            alt={prod.nombre}
                            width={420}
                            height={360}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[4/3] w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                          />
                        </button>
                      )}

                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-slate-800">
                          {prod.tiempo_entrega}
                        </span>
                        <span className="font-mono text-xs text-slate-400">{prod.sku}</span>
                      </div>
                      <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                        {prod.nombre}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600">
                        {prod.descripcion_corta}
                      </p>

                      <div className="mt-4">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                              className={`min-h-10 min-w-11 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                                tallaActual === talla
                                  ? "bg-slate-900 text-white"
                                  : "border border-stone-300 bg-white text-slate-700 hover:bg-stone-100"
                              }`}
                            >
                              {talla}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-stone-100 pt-4">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-slate-500">Precio unitario</span>
                        <span className="text-xl font-extrabold text-slate-900">
                          {formatCOP(prod.precio_cop)}
                        </span>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailProduct(prod)}
                          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-stone-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Detalle
                        </button>
                        <button
                          type="button"
                          onClick={() => addToCart(prod)}
                          className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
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

        {/* 6. REDUCCIÓN DE RIESGO & CIERRE + FAQS COLAPSADAS */}
        <section
          id="preguntas-frecuentes"
          aria-labelledby="faq-heading"
          className="elasti-accordion scroll-reveal border-t border-stone-200 bg-white py-16"
        >
          <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6">
            {/* 3 Pilares de Certeza */}
            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-6">
                <Video className="h-6 w-6 text-teal-800" />
                <h2 className="mt-3 text-base font-extrabold text-slate-900">
                  Atención en Comedal, Domicilio o Video
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Si no estás en Medellín o estás en recuperación postoperatoria, te guiamos por videollamada paso a paso o vamos a tu domicilio.
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-6">
                <MessageCircle className="h-6 w-6 text-teal-800" />
                <h2 className="mt-3 text-base font-extrabold text-slate-900">
                  Revisión de fórmula sin costo
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Envíanos la foto de tu orden médica por WhatsApp y te confirmamos el gradiente exacto antes de iniciar cualquier pago.
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-6">
                <ShieldCheck className="h-6 w-6 text-teal-800" />
                <h2 className="mt-3 text-base font-extrabold text-slate-900">
                  +23 años y Ley 1581 de 2012
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Respaldo clínico real con convenios Magisterio (FOMAG) y Universidad de Antioquia, y protección estricta de tus datos.
                </p>
              </div>
            </div>

            <div className="mx-auto max-w-4xl">
              <div className="text-center">
                <span className="text-xs font-bold uppercase tracking-widest text-teal-800">
                  Resolvemos tus últimas dudas
                </span>
                <h2
                  id="faq-heading"
                  className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
                >
                  Preguntas frecuentes antes de agendar
                </h2>
              </div>

              <div className="mt-8 space-y-3">
                {ELASTIMEDIAS_FAQS.map((faq) => (
                  <details
                    key={faq.pregunta}
                    className="rounded-2xl border border-stone-200 bg-[#FAF8F5] px-5 py-4"
                  >
                    <summary className="text-sm font-bold text-slate-900 sm:text-base">
                      {faq.pregunta}
                    </summary>
                    <div className="pt-3 text-sm leading-relaxed text-slate-700">
                      <p>{faq.respuesta}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. CIERRE FINAL & EDIFICIO COMEDAL */}
        <section id="ubicacion" className="border-t border-stone-200 bg-slate-900 py-14 text-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
                Consultorio &amp; Taller Propio
              </span>
              <h2 className="text-2xl font-extrabold">
                Visítanos en el Edificio Comedal
              </h2>
              <p className="text-sm text-slate-300">
                Atendemos pacientes particulares y convenios institucionales (FOMAG / Magisterio, Universidad de Antioquia y EPS).
              </p>
              <ul className="space-y-3 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                  <span>Edificio Comedal, Cra. 46 # 54-14, Consultorio 1501 · Medellín, Antioquia</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-teal-400" />
                  <span>+57 304 388 0108 / +57 317 646 9719 · elastimedias@hotmail.com</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                  <span>
                    Lun–Jue: 8:00 a.m. – 5:00 p.m. · Vie: 8:00 a.m. – 3:30 p.m. · Sáb: 9:00 a.m. – 12:00 m. (solo entregas)
                  </span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-6">
              <div>
                <h3 className="text-lg font-bold">¿Listo para dar el siguiente paso?</h3>
                <p className="mt-2 text-sm text-slate-300">
                  Envíanos tu fórmula por WhatsApp o inicia el diagnóstico guiado para agendar tu toma de medidas hoy mismo.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={buildWhatsAppUrl("Hola Elastimedias, quiero asesoría para agendar mi toma de medidas o enviar mi fórmula médica.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                >
                  <MessageCircle className="h-4 w-4" />
                  Hablar por WhatsApp ahora
                </a>
                <a
                  href="#buscador-clinico"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  <CreditCard className="h-4 w-4" />
                  Ir al diagnóstico
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-slate-950 px-4 py-6 text-xs text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <p>
            &copy; {new Date().getFullYear()} Elastimedias Ltda. (NIT 811.038.294) · Tratamiento de datos conforme a la Ley 1581 de 2012.
          </p>
          <button
            type="button"
            onClick={openAdmin}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            <Lock className="h-3.5 w-3.5" />
            Panel Admin &ldquo;El Coco&rdquo;
          </button>
        </div>
      </footer>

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
