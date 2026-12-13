import { useEffect, useState } from "react";
import { ArrowRight, Moon, ShoppingBag, Sun } from "lucide-react";

type Theme = "light" | "dark";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = localStorage.getItem("elasti-theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("elasti-theme", theme);
  }, [theme]);
  return { theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) };
}

interface Props {
  cartCount: number;
  onOpenCart: () => void;
  onHook: (id: "vascular" | "postop" | "ortesis" | "prevencion") => void;
}

const NAV = [
  { href: "#catalogo-medida", label: "Catálogo" },
  { href: "#como-medirte", label: "Tecnología" },
  { href: "#ubicacion", label: "Consultorio" },
];

const TAGS: { label: string; id: "vascular" | "postop" | "ortesis" }[] = [
  { label: "Várices e insuficiencia venosa", id: "vascular" },
  { label: "Recuperación postquirúrgica", id: "postop" },
  { label: "Linfedema", id: "ortesis" },
  { label: "Manejo de cicatrices y quemaduras", id: "ortesis" },
];

export function HeroElasti({ cartCount, onOpenCart, onHook }: Props) {
  const { theme, toggle } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Navegación flotante tipo píldora */}
      <header className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-3 sm:px-4">
        <nav
          aria-label="Navegación principal"
          className={`em-pill pointer-events-auto flex w-full max-w-[44rem] items-center justify-between gap-2 rounded-full py-1.5 pl-2 pr-1.5 transition-all duration-500 sm:gap-3 lg:max-w-[clamp(44rem,46vw,60rem)] ${
            scrolled ? "em-pill--scrolled" : ""
          }`}
        >
          <a
            href="#"
            aria-label="Elastimedias, inicio"
            className="em-monogram grid h-10 w-12 shrink-0 place-items-center rounded-full sm:w-14"
          >
            <span className="font-display text-[1.35rem] leading-none tracking-tight sm:text-[1.45rem]">
              e<span className="-ml-[0.08em]">m</span>
            </span>
          </a>

          <div className="hidden items-center gap-8 text-[0.86rem] font-medium text-white/90 md:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="em-navlink relative py-1 transition hover:text-white">
                {n.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={toggle}
              aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
              className="grid h-10 w-10 place-items-center rounded-full text-white/90 transition hover:bg-white/10 hover:text-white"
            >
              <span className="relative h-[18px] w-[18px]">
                <Sun
                  className={`absolute inset-0 h-[18px] w-[18px] transition-all duration-500 ${
                    theme === "dark" ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
                  }`}
                />
                <Moon
                  className={`absolute inset-0 h-[18px] w-[18px] transition-all duration-500 ${
                    theme === "dark" ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
                  }`}
                />
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir carrito (${cartCount} productos)`}
              className="relative grid h-10 w-10 place-items-center rounded-full text-white/90 transition hover:bg-white/10 hover:text-white"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-white px-1 text-[10px] font-bold text-[#1f5f73]">
                  {cartCount}
                </span>
              )}
            </button>
            <a
              href="#buscador-clinico"
              className="em-cta-pill inline-flex min-h-9 items-center rounded-full px-3.5 py-2 text-[0.76rem] font-semibold transition sm:px-4 sm:text-[0.8rem]"
            >
              Agendar Cita
            </a>
          </div>
        </nav>
      </header>

      {/* HERO — Proporciones fluidas adaptadas a MacBook, iMac y 4K */}
      <section className="em-hero relative isolate flex min-h-[100svh] flex-col overflow-hidden pb-12 pt-[calc(5.2rem+12vw)] lg:h-[100svh] lg:min-h-[680px] lg:flex-row lg:items-center lg:pb-0 lg:pt-[24vh]">
        {/* Atmósfera */}
        <div aria-hidden className="em-hero__bg absolute inset-0 -z-20" />
        {/* Halo ovalado suave detrás y debajo de las modelos */}
        <div
          aria-hidden
          className="em-hero__glow pointer-events-none absolute bottom-[4%] right-[8%] -z-10 h-[56vmin] w-[58vmin] rounded-full lg:h-[68vmin] lg:w-[62vmin]"
        />
        <div aria-hidden className="em-grain pointer-events-none absolute inset-0 -z-10" />

        {/* Wordmark gigante detrás de las modelos */}
        <h2
          aria-hidden
          className="em-wordmark font-display pointer-events-none absolute inset-x-0 top-[11vh] -z-10 select-none text-center leading-[0.84] lg:top-[13%]"
        >
          ELASTIMEDIAS
        </h2>

        {/* Monograma sutil de fondo */}
        <span
          aria-hidden
          className="em-bigmono font-display pointer-events-none absolute -bottom-[0.18em] right-[2%] -z-10 select-none leading-none"
        >
          em
        </span>

        {/* Sujeto sin fondo proporcionado al alto del Hero */}
        <img
          src="./images/hero-duo.webp"
          alt="Especialista de Elastimedias tomando medidas a una paciente con faja de compresión a medida"
          width={1467}
          height={2221}
          fetchPriority="high"
          className="em-duo pointer-events-none relative z-[2] mx-auto -mt-[2vw] mb-4 h-[44svh] w-auto max-w-none object-contain sm:h-[52svh] lg:absolute lg:bottom-0 lg:right-[15.5%] lg:m-0 lg:h-[78%]"
        />

        {/* Difuminado suave en la base para unir hero con la sección menta */}
        <div
          aria-hidden
          className="em-hero__bottom-mist pointer-events-none absolute inset-x-0 bottom-0 z-[5] hidden h-28 lg:block"
        />

        <div className="relative z-10 w-full px-6 sm:px-10 lg:px-[10vw]">
          <div className="em-copy max-w-[34rem] lg:max-w-[clamp(31rem,40vw,50rem)]">
            <p className="em-kicker em-rise lg:text-[clamp(0.66rem,0.72vw,0.84rem)]" style={{ animationDelay: "80ms" }}>
              Medellín, Colombia
            </p>

            <h1 className="em-title font-display em-rise mt-2.5 text-[2.2rem] leading-[1.09] sm:text-[2.85rem] lg:text-[clamp(2.4rem,2.95vw,3.9rem)]" style={{ animationDelay: "160ms" }}>
              Tecnologías en salud <br />
              diseñadas <em className="em-accent font-normal italic">para tu anatomía</em>
            </h1>

            <p className="em-lead em-rise mt-3.5 max-w-[29rem] text-[0.92rem] leading-relaxed lg:max-w-[clamp(27rem,34vw,42rem)] lg:text-[clamp(0.9rem,0.96vw,1.16rem)]" style={{ animationDelay: "240ms" }}>
              Prendas con gradiente de presión terapéutico, órtesis y fajas médicas confeccionadas sobre medida con precisión clínica.
            </p>

            <ul className="em-rise mt-5 flex max-w-[36rem] flex-wrap gap-2 lg:max-w-[clamp(28rem,36vw,44rem)]" style={{ animationDelay: "320ms" }} aria-label="Especialidades">
              {TAGS.map((t) => (
                <li key={t.label}>
                  <button type="button" onClick={() => onHook(t.id)} className="em-tag rounded-full px-3 py-1 text-[0.7rem] font-medium transition lg:px-3.5 lg:py-1 lg:text-[clamp(0.68rem,0.72vw,0.84rem)]">
                    {t.label}
                  </button>
                </li>
              ))}
            </ul>

            <div className="em-rise mt-6 flex flex-wrap items-center gap-6" style={{ animationDelay: "400ms" }}>
              <a href="#catalogo-medida" className="em-btn-primary group inline-flex min-h-12 items-center gap-2 rounded-full px-6 py-3 text-[0.88rem] font-semibold transition lg:px-7 lg:py-3.5 lg:text-[clamp(0.86rem,0.92vw,1.06rem)]">
                Explorar Catálogo
                <ArrowRight className="h-4 w-4 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </a>
              <a href="#como-medirte" className="em-btn-ghost text-[0.88rem] font-medium lg:text-[clamp(0.86rem,0.92vw,1.06rem)]">
                Toma de medidas
              </a>
            </div>
          </div>
        </div>

        <p className="em-badge absolute bottom-6 right-6 z-20 hidden rounded-full px-4 py-1.5 text-[0.62rem] font-medium uppercase tracking-[0.14em] sm:block lg:right-10">
          Ed. Comedal 1501 · Reg. INVIMA
        </p>
      </section>
    </>
  );
}
