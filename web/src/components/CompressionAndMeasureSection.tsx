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
      className="border-y border-stone-200 bg-white py-16"
      aria-label="Ingeniería de compresión y guía anatómica de medidas"
    >
      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6">
        {/* Bloque 1: Escala de Compresión mmHg (Bauerfeind UX) */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-800">
              <Activity className="h-4 w-4" />
              No pidas compresión por pedir
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Entiende los milímetros de mercurio (mmHg)
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Una media común de droguería aprieta igual en todas partes y puede cortar la circulación. Las prendas Elastimedias aplican un <strong>gradiente decreciente real</strong>: 100% en el tobillo, ~70% en pantorrilla y ~40% en el muslo para impulsar el retorno venoso.
            </p>

            {/* Barra de gradiente visual */}
            <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Perfil de presión decreciente real
              </p>
              <div className="mt-3 space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>Tobillo (cB) · Máximo impulso</span>
                    <span>100%</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-stone-200">
                    <div className="h-2 w-full rounded-full bg-teal-700" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>Pantorrilla (cC) · Contención media</span>
                    <span>70%</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-stone-200">
                    <div className="h-2 w-[70%] rounded-full bg-teal-600" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>Muslo (cG) · Transición suave</span>
                    <span>40%</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-stone-200">
                    <div className="h-2 w-[40%] rounded-full bg-teal-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-[#FAF8F5] p-6 sm:p-8 lg:col-span-7">
            <div
              role="tablist"
              aria-label="Niveles de compresión médica"
              className="flex border-b border-stone-300"
            >
              {(["15-20", "20-30", "30-40"] as const).map((lvl) => (
                <button
                  key={lvl}
                  id={`${scaleTabId}-${lvl}`}
                  type="button"
                  role="tab"
                  aria-selected={level === lvl}
                  onClick={() => setLevel(lvl)}
                  className={`flex-1 whitespace-nowrap px-3 py-3 text-sm font-bold transition ${
                    level === lvl ? "text-teal-800" : "text-slate-600 hover:text-slate-900"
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
              className="mt-6 space-y-4"
            >
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {currentLevel.titulo}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  {currentLevel.subtitulo}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                {currentLevel.uso}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-stone-200 bg-white p-4">
                  <span className="text-xs font-bold uppercase text-slate-500">
                    Perfil recomendado
                  </span>
                  <p className="mt-1 text-sm text-slate-800">{currentLevel.perfil}</p>
                </div>
                <div className="rounded-xl border border-stone-200 bg-white p-4">
                  <span className="text-xs font-bold uppercase text-slate-500">
                    Confección Elastimedias
                  </span>
                  <p className="mt-1 text-sm text-slate-800">{currentLevel.lineaSugerida}</p>
                </div>
              </div>

              {/* Comparativa psicológica: Genérica vs A Medida */}
              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <table className="w-full text-left text-xs">
                  <caption className="visually-hidden">
                    Comparación entre media genérica y confección a medida Elastimedias
                  </caption>
                  <thead className="border-b border-stone-200 bg-stone-50 text-[11px] uppercase text-slate-600">
                    <tr>
                      <th scope="col" className="px-4 py-2.5">Criterio</th>
                      <th scope="col" className="px-4 py-2.5">Genérica de droguería</th>
                      <th scope="col" className="px-4 py-2.5 text-teal-800">Elastimedias a medida</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    <tr>
                      <th scope="row" className="px-4 py-2.5 font-semibold text-slate-800">Presión</th>
                      <td className="px-4 py-2.5 text-slate-500">Uniforme (puede tallar o cortar)</td>
                      <td className="px-4 py-2.5 font-semibold text-teal-900">Gradiente real 100% → 40%</td>
                    </tr>
                    <tr>
                      <th scope="row" className="px-4 py-2.5 font-semibold text-slate-800">Ajuste</th>
                      <td className="px-4 py-2.5 text-slate-500">Talla estándar aproximada</td>
                      <td className="px-4 py-2.5 font-semibold text-teal-900">Contornos anatómicos exactos</td>
                    </tr>
                    <tr>
                      <th scope="row" className="px-4 py-2.5 font-semibold text-slate-800">Tejido</th>
                      <td className="px-4 py-2.5 text-slate-500">Pierde tensión rápido</td>
                      <td className="px-4 py-2.5 font-semibold text-teal-900">Lycra Powernet 82/18 + costura plana</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Bloque 2: Guía Anatómica de Toma de Medidas (Bauerfeind + Marena UX) */}
        <div className="grid gap-8 rounded-3xl border border-stone-200 bg-[#F3EFEA] p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white p-6">
              <p className="text-center text-xs font-bold uppercase tracking-wider text-teal-800">
                Mapa Anatómico · {currentMeasure.label}
              </p>

              {/* Diagrama Vectorial Clínico Interactivo */}
              <svg
                viewBox="0 0 260 320"
                role="img"
                aria-label={`Diagrama anatómico de puntos de medida para ${currentMeasure.label}`}
                className="mx-auto mt-3 h-72 w-full max-w-[240px]"
              >
                {/* Silueta minimalista pierna/torso */}
                <path
                  d="M85 28 C85 28 175 28 175 28 L178 90 C180 120 170 155 164 185 C160 205 162 245 154 275 L164 295 C166 300 158 304 140 304 L125 304 L126 270 C123 240 120 205 122 175 C118 145 110 115 106 90 L85 90 Z"
                  fill="#FAF8F5"
                  stroke="#334155"
                  strokeWidth="2"
                />
                {/* Zonas resaltadas según prenda */}
                {garment === "FAJA" && (
                  <>
                    <ellipse cx="130" cy="40" rx="44" ry="8" fill="none" stroke="#0F766E" strokeWidth="2.5" strokeDasharray="4 3" />
                    <circle cx="186" cy="40" r="11" fill="#0F766E" />
                    <text x="186" y="44" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">SUB</text>

                    <ellipse cx="132" cy="70" rx="42" ry="8" fill="none" stroke="#0F766E" strokeWidth="2.5" />
                    <circle cx="186" cy="70" r="11" fill="#0F766E" />
                    <text x="186" y="74" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">CIN</text>

                    <ellipse cx="136" cy="108" rx="42" ry="9" fill="none" stroke="#0F766E" strokeWidth="2.5" />
                    <circle cx="186" cy="108" r="11" fill="#0F766E" />
                    <text x="186" y="112" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">CAD</text>
                  </>
                )}

                {garment === "AT" && (
                  <>
                    <ellipse cx="132" cy="70" rx="42" ry="8" fill="none" stroke="#0F766E" strokeWidth="2.5" />
                    <circle cx="188" cy="70" r="11" fill="#0F766E" />
                    <text x="188" y="74" textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700">CAD</text>
                  </>
                )}

                {(garment === "AG" || garment === "AT") && (
                  <>
                    <ellipse cx="144" cy="136" rx="28" ry="7" fill="none" stroke="#0F766E" strokeWidth="2.5" />
                    <circle cx="188" cy="136" r="11" fill="#0F766E" />
                    <text x="188" y="140" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">cG</text>
                  </>
                )}

                {garment !== "FAJA" && (
                  <>
                    <ellipse cx="141" cy="208" rx="20" ry="6" fill="none" stroke="#0F766E" strokeWidth="2.5" />
                    <circle cx="188" cy="208" r="11" fill="#0F766E" />
                    <text x="188" y="212" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">cC</text>

                    <ellipse cx="140" cy="264" rx="14" ry="5" fill="none" stroke="#0F766E" strokeWidth="2.5" />
                    <circle cx="188" cy="264" r="11" fill="#0F766E" />
                    <text x="188" y="268" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">cB</text>

                    {/* Flecha vertical de largo */}
                    <line x1="72" y1={garment === "AD" ? 182 : 136} x2="72" y2="296" stroke="#0F766E" strokeWidth="2" />
                    <circle cx="52" cy="225" r="12" fill="#0F172A" />
                    <text x="52" y="229" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">
                      {garment === "AD" ? "lD" : "lG"}
                    </text>
                  </>
                )}
              </svg>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-800">
                <Ruler className="h-4 w-4" />
                Guía Clínica de Toma de Medidas
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                ¿Cómo tomamos tus medidas exactas?
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Puntos de medida según prenda"
              className="flex overflow-x-auto border-b border-stone-300"
            >
              {(["AD", "AG", "AT", "FAJA"] as const).map((g) => (
                <button
                  key={g}
                  id={`${measureTabId}-${g}`}
                  type="button"
                  role="tab"
                  aria-selected={garment === g}
                  onClick={() => setGarment(g)}
                  className={`flex-none whitespace-nowrap px-4 py-2.5 text-xs font-bold uppercase tracking-wide transition ${
                    garment === g ? "text-teal-800" : "text-slate-600 hover:text-slate-900"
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
                  className="rounded-xl border border-stone-200 bg-white p-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-teal-700 px-2 py-0.5 font-mono text-xs font-bold text-white">
                      {pt.codigo}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{pt.nombre}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {pt.donde}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-3 pt-1 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-white/80 p-3.5 text-xs text-slate-700">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>
                  <strong>Horario ideal (8:00 a.m. – 12:00 m.):</strong> Tomamos medidas en la mañana cuando las piernas están descansadas y sin inflamación.
                </span>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-white/80 p-3.5 text-xs text-slate-700">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>
                  <strong>Regla clínica:</strong> Si estás fuera de Medellín, te guiamos paso a paso por videollamada con cinta métrica flexible.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

