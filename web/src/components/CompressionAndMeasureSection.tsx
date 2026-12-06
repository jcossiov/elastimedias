import { useId, useState } from "react";
import { Activity, Clock, Ruler, ShieldCheck } from "lucide-react";

type CompressionLevel = "15-20" | "20-30" | "30-40";
type GarmentGuide = "AD" | "AG" | "AT" | "FAJA";

const COMPRESSION_DATA: Record<
  CompressionLevel,
  {
    titulo: string;
    subtitulo: string;
    uso: string;
    perfil: string;
    lineaSugerida: string;
  }
> = {
  "15-20": {
    titulo: "Compresión Ligera / Preventiva (15–20 mmHg)",
    subtitulo: "Descanso venoso y prevención diaria",
    uso: "Alivia piernas cansadas, hinchazón leve al final del día y previene várices tempranas.",
    perfil: "Ideal para docentes, personal de oficina, viajeros frecuentes y embarazo temprano.",
    lineaSugerida: "Disponible en Línea Comercial por talla (despacho inmediato) o a medida.",
  },
  "20-30": {
    titulo: "Compresión Médica Moderada (20–30 mmHg)",
    subtitulo: "Estándar terapéutico vascular",
    uso: "Tratamiento clínico de insuficiencia venosa, várices marcadas, edema moderado y post-escleroterapia.",
    perfil: "Pacientes remitidos por medicina vascular o general con fórmula médica.",
    lineaSugerida: "Confección a medida en Lycra Powernet (5 a 8 días hábiles).",
  },
  "30-40": {
    titulo: "Compresión Terapéutica Alta (30–40 mmHg)",
    subtitulo: "Alta contención venosa y linfática",
    uso: "Indicada para linfedema, síndrome post-trombótico, úlcera venosa cicatrizada y manejo severo.",
    perfil: "Requiere toma de medidas anatómicas exactas y fórmula del especialista.",
    lineaSugerida: "Exclusiva bajo toma de medidas profesional (Ed. Comedal, domicilio o videollamada).",
  },
};

const MEASURE_GUIDES: Record<
  GarmentGuide,
  {
    label: string;
    puntos: { codigo: string; nombre: string; donde: string }[];
  }
> = {
  AD: {
    label: "Rodilla (AD)",
    puntos: [
      { codigo: "cB", nombre: "Tobillo", donde: "Parte más delgada encima del hueso del tobillo." },
      { codigo: "cC", nombre: "Pantorrilla", donde: "Contorno más ancho del gemelo." },
      { codigo: "lD", nombre: "Largo bajo rodilla", donde: "Desde el piso hasta 2 cm debajo de la rodilla." },
    ],
  },
  AG: {
    label: "Al Muslo (AG)",
    puntos: [
      { codigo: "cB", nombre: "Tobillo", donde: "Parte más estrecha del tobillo (punto ancla de presión)." },
      { codigo: "cC", nombre: "Pantorrilla", donde: "Zona de mayor volumen muscular." },
      { codigo: "cG", nombre: "Muslo superior", donde: "5 cm debajo del pliegue glúteo." },
      { codigo: "lG", nombre: "Largo pierna", donde: "Desde el talón/piso hasta la zona superior del muslo." },
    ],
  },
  AT: {
    label: "Pantalón (AT)",
    puntos: [
      { codigo: "cB / cC", nombre: "Tobillo y Pantorrilla", donde: "Márgenes inferiores del gradiente venoso." },
      { codigo: "cG", nombre: "Muslo", donde: "Contorno superior de ambas piernas." },
      { codigo: "CAD", nombre: "Cadera y Cintura", donde: "Parte más prominente de cadera y contorno natural de cintura." },
    ],
  },
  FAJA: {
    label: "Faja Post-Op",
    puntos: [
      { codigo: "SUB", nombre: "Base del busto", donde: "Contorno justo debajo del busto donde ancla el tiro alto." },
      { codigo: "CIN", nombre: "Cintura", donde: "Zona media del abdomen sin hundir la cinta métrica." },
      { codigo: "CAD", nombre: "Cadera y Muslo", donde: "Contorno máximo de cadera y muslo medio para el short." },
    ],
  },
};

export function CompressionAndMeasureSection() {
  const [level, setLevel] = useState<CompressionLevel>("20-30");
  const [garment, setGarment] = useState<GarmentGuide>("AD");
  const scaleTabId = useId();
  const measureTabId = useId();

  const currentLevel = COMPRESSION_DATA[level];
  const currentMeasure = MEASURE_GUIDES[garment];

  return (
    <section
      id="como-medirte"
      className="em-band-white py-24"
      aria-label="Ingeniería de compresión y guía anatómica de medidas"
    >
      <div className="mx-auto max-w-7xl space-y-24 px-4 sm:px-6">
        {/* Bloque 1: Escala de Compresión mmHg */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 space-y-5 lg:col-span-5">
            <span className="em-kicker-accent inline-flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5" />
              Ingeniería de Compresión
            </span>
            <h2 className="em-heading text-3xl sm:text-4xl">
              Entiende los milímetros de <em className="em-accent font-normal italic">mercurio (mmHg)</em>
            </h2>
            <p className="em-muted text-sm leading-relaxed">
              Una media común aprieta igual en todas partes y puede cortar la circulación. Las prendas Elastimedias aplican un <strong className="em-ink font-semibold">gradiente decreciente real</strong>: 100% en el tobillo, ~70% en pantorrilla y ~40% en el muslo para impulsar el retorno venoso.
            </p>

            {/* Barra de gradiente visual */}
            <div className="em-card rounded-2xl p-5">
              <p className="em-kicker">
                Perfil de presión decreciente real
              </p>
              <div className="mt-4 space-y-3 text-xs">
                <div>
                  <div className="em-ink flex justify-between font-medium">
                    <span>Tobillo (cB) · Máximo impulso</span>
                    <span className="em-accent font-mono font-bold">100%</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-[var(--em-tag-bg)]">
                    <div className="h-2 w-full rounded-full bg-gradient-to-r from-[#1f5f73] to-[#3f7f94] dark:from-[#7fa7b6] dark:to-[#a9cdd9]" />
                  </div>
                </div>
                <div>
                  <div className="em-ink flex justify-between font-medium">
                    <span>Pantorrilla (cC) · Contención media</span>
                    <span className="em-accent font-mono font-bold">70%</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-[var(--em-tag-bg)]">
                    <div className="h-2 w-[70%] rounded-full bg-gradient-to-r from-[#1f5f73] to-[#3f7f94] dark:from-[#7fa7b6] dark:to-[#a9cdd9]" />
                  </div>
                </div>
                <div>
                  <div className="em-ink flex justify-between font-medium">
                    <span>Muslo (cG) · Transición suave</span>
                    <span className="em-accent font-mono font-bold">40%</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-[var(--em-tag-bg)]">
                    <div className="h-2 w-[40%] rounded-full bg-gradient-to-r from-[#1f5f73] to-[#3f7f94] dark:from-[#7fa7b6] dark:to-[#a9cdd9]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="em-card min-w-0 rounded-3xl p-5 sm:p-8 lg:col-span-7">
            <div
              role="tablist"
              aria-label="Niveles de compresión médica"
              className="em-divider flex border-b"
            >
              {(["15-20", "20-30", "30-40"] as const).map((lvl) => (
                <button
                  key={lvl}
                  id={`${scaleTabId}-${lvl}`}
                  type="button"
                  role="tab"
                  aria-selected={level === lvl}
                  onClick={() => setLevel(lvl)}
                  className={`flex-1 whitespace-nowrap px-3 py-3 text-sm font-semibold transition ${
                    level === lvl
                      ? "em-accent"
                      : "em-muted hover:text-[var(--em-ink)]"
                  }`}
                >
                  {lvl} mmHg
                </button>
              ))}
            </div>

            <div
              role="tabpanel"
              aria-labelledby={`${scaleTabId}-${level}`}
              tabIndex={0}
              className="mt-6 space-y-5"
            >
              <div>
                <h3 className="em-ink text-lg font-bold">
                  {currentLevel.titulo}
                </h3>
                <p className="em-kicker-accent mt-1">
                  {currentLevel.subtitulo}
                </p>
              </div>
              <p className="em-ink-soft text-sm leading-relaxed">
                {currentLevel.uso}
              </p>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="em-card-soft rounded-xl p-4">
                  <span className="em-kicker">Perfil recomendado</span>
                  <p className="em-ink-soft mt-1.5 text-sm leading-relaxed">{currentLevel.perfil}</p>
                </div>
                <div className="em-card-soft rounded-xl p-4">
                  <span className="em-kicker">Confección</span>
                  <p className="em-ink-soft mt-1.5 text-sm leading-relaxed">{currentLevel.lineaSugerida}</p>
                </div>
              </div>

              <div className="em-card-soft overflow-x-auto rounded-2xl">
                <table className="w-full text-left text-xs">
                  <caption className="visually-hidden">
                    Comparación entre media genérica y confección a medida Elastimedias
                  </caption>
                  <thead className="em-divider border-b text-[11px] uppercase tracking-wider">
                    <tr>
                      <th scope="col" className="em-muted px-4 py-3 font-semibold">Criterio</th>
                      <th scope="col" className="em-muted px-4 py-3 font-semibold">Genérica</th>
                      <th scope="col" className="em-accent px-4 py-3 font-bold">Elastimedias a medida</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--em-border)]">
                    <tr>
                      <th scope="row" className="em-ink px-4 py-3 font-semibold">Presión</th>
                      <td className="em-muted px-4 py-3">Uniforme (puede tallar o cortar)</td>
                      <td className="em-ink px-4 py-3 font-semibold">Gradiente real 100% → 40%</td>
                    </tr>
                    <tr>
                      <th scope="row" className="em-ink px-4 py-3 font-semibold">Ajuste</th>
                      <td className="em-muted px-4 py-3">Talla estándar aproximada</td>
                      <td className="em-ink px-4 py-3 font-semibold">Contornos anatómicos exactos</td>
                    </tr>
                    <tr>
                      <th scope="row" className="em-ink px-4 py-3 font-semibold">Tejido</th>
                      <td className="em-muted px-4 py-3">Pierde tensión rápido</td>
                      <td className="em-ink px-4 py-3 font-semibold">Lycra Powernet 82/18 + costura plana</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Bloque 2: Guía Anatómica de Toma de Medidas */}
        <div className="em-card grid gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 lg:col-span-5">
            <div className="em-card-soft overflow-hidden rounded-2xl p-6">
              <p className="em-kicker-accent text-center">
                Mapa Anatómico · {currentMeasure.label}
              </p>

              <svg
                viewBox="0 0 260 320"
                role="img"
                aria-label={`Diagrama anatómico de puntos de medida para ${currentMeasure.label}`}
                className="mx-auto mt-4 h-72 w-full max-w-[240px]"
              >
                <path
                  d="M85 28 C85 28 175 28 175 28 L178 90 C180 120 170 155 164 185 C160 205 162 245 154 275 L164 295 C166 300 158 304 140 304 L125 304 L126 270 C123 240 120 205 122 175 C118 145 110 115 106 90 L85 90 Z"
                  fill="var(--em-bg)"
                  stroke="var(--em-muted)"
                  strokeWidth="1.8"
                />
                {garment === "FAJA" && (
                  <>
                    <ellipse cx="130" cy="40" rx="44" ry="8" fill="none" stroke="var(--em-accent)" strokeWidth="2.4" strokeDasharray="4 3" />
                    <circle cx="186" cy="40" r="12" fill="var(--em-accent)" />
                    <text x="186" y="43.5" textAnchor="middle" fill="var(--em-bg)" fontSize="8.5" fontWeight="700">SUB</text>

                    <ellipse cx="132" cy="70" rx="42" ry="8" fill="none" stroke="var(--em-accent)" strokeWidth="2.4" />
                    <circle cx="186" cy="70" r="12" fill="var(--em-accent)" />
                    <text x="186" y="73.5" textAnchor="middle" fill="var(--em-bg)" fontSize="8.5" fontWeight="700">CIN</text>

                    <ellipse cx="136" cy="108" rx="42" ry="9" fill="none" stroke="var(--em-accent)" strokeWidth="2.4" />
                    <circle cx="186" cy="108" r="12" fill="var(--em-accent)" />
                    <text x="186" y="111.5" textAnchor="middle" fill="var(--em-bg)" fontSize="8.5" fontWeight="700">CAD</text>
                  </>
                )}

                {garment === "AT" && (
                  <>
                    <ellipse cx="132" cy="70" rx="42" ry="8" fill="none" stroke="var(--em-accent)" strokeWidth="2.4" />
                    <circle cx="188" cy="70" r="12" fill="var(--em-accent)" />
                    <text x="188" y="73.5" textAnchor="middle" fill="var(--em-bg)" fontSize="8.5" fontWeight="700">CAD</text>
                  </>
                )}

                {(garment === "AG" || garment === "AT") && (
                  <>
                    <ellipse cx="144" cy="136" rx="28" ry="7" fill="none" stroke="var(--em-accent)" strokeWidth="2.4" />
                    <circle cx="188" cy="136" r="12" fill="var(--em-accent)" />
                    <text x="188" y="139.5" textAnchor="middle" fill="var(--em-bg)" fontSize="9" fontWeight="700">cG</text>
                  </>
                )}

                {garment !== "FAJA" && (
                  <>
                    <ellipse cx="141" cy="208" rx="20" ry="6" fill="none" stroke="var(--em-accent)" strokeWidth="2.4" />
                    <circle cx="188" cy="208" r="12" fill="var(--em-accent)" />
                    <text x="188" y="211.5" textAnchor="middle" fill="var(--em-bg)" fontSize="9" fontWeight="700">cC</text>

                    <ellipse cx="140" cy="264" rx="14" ry="5" fill="none" stroke="var(--em-accent)" strokeWidth="2.4" />
                    <circle cx="188" cy="264" r="12" fill="var(--em-accent)" />
                    <text x="188" y="267.5" textAnchor="middle" fill="var(--em-bg)" fontSize="9" fontWeight="700">cB</text>

                    <line x1="72" y1={garment === "AD" ? 182 : 136} x2="72" y2="296" stroke="var(--em-accent)" strokeWidth="2" />
                    <circle cx="52" cy="225" r="12" fill="var(--em-ink)" />
                    <text x="52" y="228.5" textAnchor="middle" fill="var(--em-bg)" fontSize="9" fontWeight="700">
                      {garment === "AD" ? "lD" : "lG"}
                    </text>
                  </>
                )}
              </svg>
            </div>
          </div>

          <div className="min-w-0 space-y-5 lg:col-span-7">
            <div>
              <span className="em-kicker-accent inline-flex items-center gap-1.5">
                <Ruler className="h-3.5 w-3.5" />
                Guía Anatómica de Medidas
              </span>
              <h2 className="em-heading mt-2 text-3xl sm:text-4xl">
                ¿Cómo tomamos tus <em className="em-accent font-normal italic">medidas exactas</em>?
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Puntos de medida según prenda"
              className="em-divider flex overflow-x-auto border-b"
            >
              {(["AD", "AG", "AT", "FAJA"] as const).map((g) => (
                <button
                  key={g}
                  id={`${measureTabId}-${g}`}
                  type="button"
                  role="tab"
                  aria-selected={garment === g}
                  onClick={() => setGarment(g)}
                  className={`flex-none whitespace-nowrap px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                    garment === g ? "em-accent" : "em-muted hover:text-[var(--em-ink)]"
                  }`}
                >
                  {MEASURE_GUIDES[g].label}
                </button>
              ))}
            </div>

            <div
              role="tabpanel"
              aria-labelledby={`${measureTabId}-${garment}`}
              tabIndex={0}
              className="grid gap-3 sm:grid-cols-2"
            >
              {currentMeasure.puntos.map((pt) => (
                <div
                  key={pt.codigo}
                  className="em-card-soft rounded-xl p-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="em-btn-action rounded-md px-2 py-0.5 font-mono text-xs font-bold">
                      {pt.codigo}
                    </span>
                    <span className="em-ink text-sm font-bold">{pt.nombre}</span>
                  </div>
                  <p className="em-muted mt-1.5 text-xs leading-relaxed">
                    {pt.donde}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-3 pt-1 sm:grid-cols-2">
              <div className="em-card-soft em-ink-soft flex items-start gap-2.5 rounded-xl p-3.5 text-xs leading-relaxed">
                <Clock className="em-accent mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong className="em-ink">Toma en sede sin costo (8:00 a.m. – 12:00 m.):</strong> En camilla en Ed. Comedal sin inflamación; también ofrecemos domicilio a costo accesible.
                </span>
              </div>
              <div className="em-card-soft em-ink-soft flex items-start gap-2.5 rounded-xl p-3.5 text-xs leading-relaxed">
                <ShieldCheck className="em-accent mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong className="em-ink">Videollamada nacional:</strong> Si estás fuera de Medellín o con movilidad reducida, te guiamos paso a paso en vivo.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
