import { useId, useState } from "react";
import { ExternalLink, Film, Play, Ruler, Scissors, ShieldCheck, Sparkles, Youtube } from "lucide-react";

const PANEO_CHAPTERS = [
  {
    id: "toma",
    titulo: "Toma de medidas matutina",
    desc: "En camilla sin costo en Ed. Comedal (Cons. 1501), a domicilio o por videollamada capturamos tus puntos anatómicos cB, cC y cG sin edema.",
    imagen: "./images/catalog/media-rodilla.webp",
    icono: Ruler,
  },
  {
    id: "corte",
    titulo: "Corte en Lycra Powernet 82/18",
    desc: "Este tipo de tejido de malla entrelazada ofrece mayor estabilidad dimensional y resistencia al desgarro o \"corrido\" en comparación con tejidos circulares básicos, además de aportar contención firme para manejo de edema y soporte tisular.",
    imagen: "./images/catalog/faja-short-cargaderas.webp",
    icono: Scissors,
  },
  {
    id: "costura",
    titulo: "Costura plana y puntera abierta",
    desc: "Confección sin bordes agresivos que lastimen la piel y terminación elástica suave que evita que la prenda se baje o enrolle.",
    imagen: "./images/catalog/media-pantalon-faja.webp",
    icono: Sparkles,
  },
  {
    id: "control",
    titulo: "Control clínico y entrega",
    desc: "Validación final de compresión en 5 a 8 días hábiles para enfermedad venosa, linfedema, cicatrización o postquirúrgico.",
    imagen: "./images/catalog/media-pantalon-mujer.webp",
    icono: ShieldCheck,
  },
] as const;

const TUTORIALES_USO = [
  {
    titulo: "Cómo poner tus medias paso a paso",
    subtitulo: "Técnica correcta para evitar pliegues y cuidar la elasticidad de tu prenda.",
    url: "https://youtube.com/shorts/dTchk6AD1Ck",
  },
  {
    titulo: "Ajuste rápido sin lastimar el tejido",
    subtitulo: "Consejos prácticos de nuestro taller para colocar tus medias cada mañana.",
    url: "https://www.youtube.com/shorts/LEqzmLd86wc",
  },
] as const;

export function AtelierVideoSection() {
  const headingId = useId();
  const [activeChapter, setActiveChapter] = useState(0);
  const chapter = PANEO_CHAPTERS[activeChapter];

  return (
    <section
      id="atelier-paneo"
      aria-labelledby={headingId}
      className="em-band-mint-center scroll-reveal py-24"
    >
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="em-kicker-accent inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Taller Edificio Comedal
            </span>
            <h2
              id={headingId}
              className="em-heading mt-2 text-3xl sm:text-4xl"
            >
              Así nace tu prenda a medida <em className="em-accent font-normal italic">en 4 pasos</em>
            </h2>
          </div>
          <p className="em-muted max-w-md text-sm leading-relaxed">
            En insuficiencia venosa y linfedema, las piernas tienen asimetrías o edemas localizados que una talla estándar no resuelve. Medir los contornos permite adaptar el perfil compresivo a cada extremidad.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-[var(--em-border-strong)] bg-[#082128] shadow-xl">
              <div className="relative aspect-video w-full overflow-hidden bg-[#082128]">
                <img
                  src={chapter.imagen}
                  alt={chapter.titulo}
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top opacity-92 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#082128]/90 via-[#082128]/25 to-transparent" />
              </div>

              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-white/15 bg-[#082128]/85 p-4 text-white backdrop-blur-md">
                <div className="max-w-md">
                  <h3 className="text-base font-bold text-white">{chapter.titulo}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#c7d8dd]">
                    {chapter.desc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-3 lg:col-span-5">
            {PANEO_CHAPTERS.map((item, idx) => {
              const Icon = item.icono;
              const selected = activeChapter === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveChapter(idx)}
                  aria-pressed={selected}
                  className={`flex w-full items-start gap-3.5 rounded-2xl p-4 text-left transition ${
                    selected
                      ? "em-card ring-1 ring-[var(--em-accent)]"
                      : "em-card-soft opacity-85 hover:opacity-100"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                      selected ? "em-btn-action" : "em-tag"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="em-ink block text-sm font-bold">
                      {item.titulo}
                    </span>
                    <p className="em-muted mt-1 text-xs leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Guía visual real de elastimedias.com: ¿Cómo ponerlas? */}
        <div className="em-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="em-kicker-accent inline-flex items-center gap-1.5">
                <Youtube className="h-3.5 w-3.5" />
                Tutoriales Oficiales · ¿Cómo ponerlas?
              </span>
              <h3 className="em-heading mt-1.5 text-2xl">
                Aprende a ponerte tus <em className="em-accent font-normal italic">medias de compresión</em>
              </h3>
            </div>
            <a
              href="https://www.youtube.com/@Elastimedias"
              target="_blank"
              rel="noopener noreferrer"
              className="em-btn-outline inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
            >
              Ver canal @Elastimedias
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {TUTORIALES_USO.map((tut) => (
              <a
                key={tut.url}
                href={tut.url}
                target="_blank"
                rel="noopener noreferrer"
                className="em-card-soft em-card-interactive group flex items-center justify-between gap-4 rounded-2xl p-5"
              >
                <div className="flex items-start gap-3.5">
                  <span className="em-btn-action flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
                    <Play className="ml-0.5 h-4 w-4" />
                  </span>
                  <div>
                    <span className="em-ink block text-sm font-bold group-hover:text-[var(--em-accent)]">
                      {tut.titulo}
                    </span>
                    <span className="em-muted mt-1 block text-xs leading-relaxed">
                      {tut.subtitulo}
                    </span>
                  </div>
                </div>
                <ExternalLink className="em-muted h-4 w-4 shrink-0 transition group-hover:text-[var(--em-accent)]" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
