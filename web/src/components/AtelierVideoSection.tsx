import { useEffect, useId, useRef, useState } from "react";
import { Film, Pause, Play, Ruler, Scissors, ShieldCheck, Sparkles } from "lucide-react";

const PANEO_CHAPTERS = [
  {
    id: "01",
    titulo: "Toma de medidas matutina",
    tiempo: "00:00 – 00:06",
    desc: "En camilla (Ed. Comedal Cons. 1501), a domicilio o por videollamada capturamos los puntos anatómicos cB, cC y cG sin edema.",
    imagen: "/images/catalog/media-rodilla.webp",
    icono: Ruler,
  },
  {
    id: "02",
    titulo: "Corte en Lycra Powernet 82/18",
    tiempo: "00:06 – 00:13",
    desc: "Tela tejida de alta contención (82% Poliamida · 18% Elastano) que garantiza gradiente decreciente real del tobillo hacia arriba.",
    imagen: "/images/catalog/faja-short-cargaderas.webp",
    icono: Scissors,
  },
  {
    id: "03",
    titulo: "Costura plana y puntera abierta",
    tiempo: "00:13 – 00:20",
    desc: "Confección sin bordes agresivos que lastimen la piel y terminación elástica suave que evita que la prenda se enrolle.",
    imagen: "/images/catalog/media-pantalon-faja.webp",
    icono: Sparkles,
  },
  {
    id: "04",
    titulo: "Control clínico y entrega (5–8 días)",
    tiempo: "00:20 – 00:26",
    desc: "Validación final de compresión para enfermedad venosa, linfedema, postquirúrgico o cicatrización.",
    imagen: "/images/catalog/media-pantalon-mujer.webp",
    icono: ShieldCheck,
  },
] as const;

export function AtelierVideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const headingId = useId();
  const [activeChapter, setActiveChapter] = useState(0);
  const [videoAvailable, setVideoAvailable] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  // Respeta prefers-reduced-motion: nunca inicia movimiento automático si el usuario prefiere reducirlo
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (prefersReduced: boolean) => {
      const vid = videoRef.current;
      if (!vid) return;
      if (prefersReduced) {
        vid.removeAttribute("autoplay");
        vid.pause();
        setIsPlaying(false);
      }
    };
    sync(mq.matches);
    const handler = (e: MediaQueryListEvent) => sync(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  function togglePlay() {
    const vid = videoRef.current;
    if (!vid || !videoAvailable) return;
    if (vid.paused) {
      vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  }

  const chapter = PANEO_CHAPTERS[activeChapter];

  return (
    <section
      id="atelier-paneo"
      aria-labelledby={headingId}
      className="scroll-reveal border-b border-stone-200 bg-[#F3EFEA] py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-800">
              <Film className="h-4 w-4" />
              Recorrido Visual del Taller · Ed. Comedal
            </span>
            <h2
              id={headingId}
              className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            >
              Así nace tu prenda a medida en 4 pasos
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-600">
            Explora cada etapa del paneo clínico mientras conoces cómo convertimos tus medidas en compresión médica real.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-center">
          {/* Visor de Video Paneo 16:9 (lazy-loaded + fallback interactivo elegante) */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-stone-300 bg-slate-900 shadow-sm">
              {videoAvailable ? (
                <video
                  ref={videoRef}
                  {...({ loading: "lazy" } as Record<string, string>)}
                  preload="metadata"
                  loop
                  muted
                  playsInline
                  width={1280}
                  height={720}
                  poster={chapter.imagen}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onError={() => setVideoAvailable(false)}
                  className="aspect-video w-full object-cover"
                >
                  <source
                    src="/videos/elastimedias-paneo.mp4"
                    type="video/mp4"
                    onError={() => setVideoAvailable(false)}
                  />
                </video>
              ) : (
                <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                  <img
                    src={chapter.imagen}
                    alt={chapter.titulo}
                    width={1280}
                    height={720}
                    loading="lazy"
                    className="h-full w-full object-cover object-top opacity-90 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                </div>
              )}

              {/* Barra inferior interactiva + control Pausa/Play accesible (WCAG 2.2.2) */}
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-slate-950/80 p-4 text-white backdrop-blur">
                <div className="max-w-md">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-teal-300">
                    Plano {chapter.id} · {chapter.tiempo}
                  </span>
                  <h3 className="mt-0.5 text-base font-extrabold">{chapter.titulo}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">
                    {chapter.desc}
                  </p>
                </div>

                {videoAvailable && (
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-900 hover:bg-stone-100"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" /> Pausar video
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" /> Reproducir paneo
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Selector interactivo de 4 capítulos del paneo */}
          <div className="space-y-3 lg:col-span-5">
            {PANEO_CHAPTERS.map((item, idx) => {
              const Icon = item.icono;
              const selected = activeChapter === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveChapter(idx)}
                  aria-pressed={selected}
                  className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                    selected
                      ? "border-teal-700 bg-white shadow-sm"
                      : "border-stone-200 bg-white/60 hover:bg-white"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      selected
                        ? "bg-teal-800 text-white"
                        : "bg-stone-200 text-slate-700"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-teal-800">
                        {item.id}
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">
                        {item.titulo}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
