import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Eye,
  MessageCircle,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { buildWhatsAppUrl, formatCOP } from "../lib/cocoClient";
import type { Producto } from "../types";

export type NecesidadId = "vascular" | "postop" | "ortesis" | "prevencion";
type FormulaId = "con_formula" | "sin_formula";
type ZonaId = "rodilla" | "pierna_completa" | "abdomen" | "extremidad_sup";

interface GuidedFinderProps {
  productos: Producto[];
  presetNecesidad?: { id: NecesidadId; seq: number } | null;
  onInspectProduct: (producto: Producto) => void;
  onScheduleMeasure: (producto: Producto) => void;
  onAddCommercialToCart: (producto: Producto) => void;
}

export function GuidedFinder({
  productos,
  presetNecesidad,
  onInspectProduct,
  onScheduleMeasure,
  onAddCommercialToCart,
}: GuidedFinderProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [necesidad, setNecesidad] = useState<NecesidadId>("vascular");
  const [formula, setFormula] = useState<FormulaId>("con_formula");
  const [zona, setZona] = useState<ZonaId>("rodilla");

  useEffect(() => {
    if (!presetNecesidad) return;
    setNecesidad(presetNecesidad.id);
    if (presetNecesidad.id === "postop") setZona("abdomen");
    else if (presetNecesidad.id === "ortesis") setZona("extremidad_sup");
    else setZona("rodilla");
    setStep(2);
  }, [presetNecesidad]);

  const recomendaciones = useMemo(() => {
    const activos = productos.filter((p) => p.activo);
    const scored = activos.map((prod) => {
      let score = 0;

      if (necesidad === "prevencion" && formula === "sin_formula") {
        if (prod.linea === "generica") score += 7;
      } else {
        if (prod.linea === "a_medida") score += 5;
      }

      if (necesidad === "vascular" && prod.categoria === "medias_compresion") score += 5;
      if (necesidad === "postop" && prod.categoria === "fajas") score += 7;
      if (necesidad === "ortesis" && prod.categoria === "ortesis") score += 7;
      if (necesidad === "prevencion" && prod.categoria === "descanso_comercial") score += 5;

      const slug = prod.slug.toLowerCase();
      if (zona === "rodilla" && (slug.includes("rodilla") || slug.includes("calcetin"))) {
        score += 6;
      }
      if (
        zona === "pierna_completa" &&
        (slug.includes("muslo") || slug.includes("pantalon"))
      ) {
        score += 6;
      }
      if (zona === "abdomen" && (slug.includes("faja") || slug.includes("bicicletero"))) {
        score += 6;
      }
      if (
        zona === "extremidad_sup" &&
        (slug.includes("guante") ||
          slug.includes("manopla") ||
          slug.includes("mascara") ||
          slug.includes("munon"))
      ) {
        score += 7;
      }

      return { prod, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((item) => item.prod);
  }, [productos, necesidad, formula, zona]);

  const guiaClinica =
    necesidad === "prevencion" && formula === "sin_formula"
      ? {
          nivel: "15–20 mmHg · Preventiva / Descanso Diario",
          titulo: "Tu camino ideal: Línea Comercial por Talla",
          mensaje:
            "Para descanso diario, docencia o viajes sin fórmula médica, puedes comprar directo con pago seguro Bold y recibir en 1 a 2 días hábiles.",
        }
      : necesidad === "postop"
      ? {
          nivel: "Compresión Postquirúrgica Graduada",
          titulo: "Tu camino ideal: Faja Postquirúrgica a Medida",
          mensaje:
            "En postoperatorio, una prenda estándar que enrolle o marque la piel retrasa tu recuperación. Confeccionamos sobre tus medidas reales en 5 a 8 días hábiles.",
        }
      : necesidad === "ortesis"
      ? {
          nivel: "Presoterapia Clínica Especializada",
          titulo: "Tu camino ideal: Órtesis Anatómica a Medida",
          mensaje:
            "Elaboramos guantes, manoplas, máscaras y fundas para muñón milimétricamente adaptadas a la fórmula de tu especialista.",
        }
      : {
          nivel: "20–30 mmHg / 30–40 mmHg · Terapéutica a Medida",
          titulo: "Tu camino ideal: Media Vascular con Gradiente Real",
          mensaje:
            "Confeccionada en Lycra Powernet sobre tus contornos matutinos para impulsar el retorno venoso sin cortar la circulación.",
        };

  const principal = recomendaciones[0];
  const alternativa = recomendaciones[1];

  return (
    <section
      id="buscador-clinico"
      aria-labelledby="finder-heading"
      className="scroll-reveal mx-auto max-w-5xl px-4 py-16 sm:px-6"
    >
      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        {/* Encabezado limpio con indicador de progreso */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 bg-[#F3EFEA] px-6 py-5 sm:px-10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-800">
              <Stethoscope className="h-4 w-4" />
              Diagnóstico Guiado en 30 Segundos
            </span>
            <h2
              id="finder-heading"
              className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
            >
              Te ayudamos a elegir sin adivinar
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            {([1, 2, 3, 4] as const).map((n) => (
              <span
                key={n}
                className={`flex h-7 min-w-7 items-center justify-center rounded-full px-2 transition ${
                  step === n
                    ? "bg-teal-800 text-white"
                    : step > n
                    ? "bg-teal-100 text-teal-900"
                    : "bg-stone-200 text-slate-500"
                }`}
              >
                {n === 4 ? "✓" : `0${n}`}
              </span>
            ))}
          </div>
        </div>

        {/* Contenido progresivo: 1 pregunta enfocada por pantalla */}
        <div className="p-6 sm:p-10">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Paso 1 de 3
                </span>
                <h3 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
                  ¿Qué molestia o indicación clínica quieres atender hoy?
                </h3>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    {
                      id: "vascular",
                      title: "Várices, calambres o piernas cansadas",
                      desc: "Tratamiento venoso y linfático de miembros inferiores.",
                    },
                    {
                      id: "postop",
                      title: "Recuperación postquirúrgica / faja médica",
                      desc: "Lipoescultura, cirugía abdominal o moldeo clínico.",
                    },
                    {
                      id: "ortesis",
                      title: "Cicatrización, quemaduras o linfedema",
                      desc: "Guantes, manoplas, máscaras o fundas para muñón.",
                    },
                    {
                      id: "prevencion",
                      title: "Prevención diaria (docente, oficina, viajes)",
                      desc: "Descanso venoso ligero para largas jornadas de pie.",
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setNecesidad(item.id);
                      if (item.id === "postop") setZona("abdomen");
                      else if (item.id === "ortesis") setZona("extremidad_sup");
                      else setZona("rodilla");
                      setStep(2);
                    }}
                    className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition hover:border-teal-700 hover:bg-teal-50/40 ${
                      necesidad === item.id
                        ? "border-teal-700 bg-teal-50/40"
                        : "border-stone-200 bg-[#FAF8F5]"
                    }`}
                  >
                    <div>
                      <span className="block text-sm font-extrabold text-slate-900 group-hover:text-teal-900">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                        {item.desc}
                      </span>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-800">
                      Seleccionar <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Paso 2 de 3
                  </span>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
                    ¿Cuentas con fórmula médica o remisión?
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Atrás
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormula("con_formula");
                    setStep(3);
                  }}
                  className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-6 text-left transition hover:border-teal-700 hover:bg-teal-50/40"
                >
                  <span className="block text-base font-extrabold text-slate-900">
                    Sí, tengo fórmula o indicación médica
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-slate-600">
                    Te orientamos sobre el gradiente exacto (20–30 o 30–40 mmHg) y tomamos tus medidas en camilla, a domicilio o por videollamada.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFormula("sin_formula");
                    setStep(3);
                  }}
                  className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-6 text-left transition hover:border-teal-700 hover:bg-teal-50/40"
                >
                  <span className="block text-base font-extrabold text-slate-900">
                    No, busco prevención o asesoría directa
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-slate-600">
                    Te mostramos si te conviene nuestra Línea Comercial por talla (despacho inmediato) o una valoración personalizada sin compromiso.
                  </span>
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Paso 3 de 3
                  </span>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
                    ¿Qué zona del cuerpo necesita soporte?
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Atrás
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    { id: "rodilla", title: "Hasta la rodilla (AD / Calcetín)", desc: "Pantorrilla, tobillo y prevención vascular diaria." },
                    { id: "pierna_completa", title: "Al muslo o media pantalón (AG / AT)", desc: "Cobertura completa bilateral, unilateral o con liguero." },
                    { id: "abdomen", title: "Abdomen, cadera y muslo (Faja)", desc: "Control postquirúrgico tiro alto o uso diario." },
                    { id: "extremidad_sup", title: "Brazo, mano, rostro o muñón", desc: "Presoterapia especializada y cicatrización." },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setZona(item.id);
                      setStep(4);
                    }}
                    className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-5 text-left transition hover:border-teal-700 hover:bg-teal-50/40"
                  >
                    <span className="block text-sm font-extrabold text-slate-900">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-xs text-slate-600">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && principal && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-900">
                  <Sparkles className="h-3.5 w-3.5 text-teal-700" />
                  {guiaClinica.nivel}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Volver a diagnosticar
                </button>
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {guiaClinica.titulo}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{guiaClinica.mensaje}</p>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                {/* Recomendación Principal */}
                <div className="flex flex-col justify-between rounded-2xl border-2 border-teal-700/30 bg-[#FAF8F5] p-5 sm:flex-row sm:items-center sm:gap-6 lg:col-span-8">
                  {principal.imagen_url && (
                    <img
                      src={principal.imagen_url}
                      alt={principal.nombre}
                      width={180}
                      height={180}
                      className="h-40 w-full rounded-xl border border-stone-200 object-cover object-top sm:h-44 sm:w-44 sm:shrink-0"
                    />
                  )}
                  <div className="mt-4 flex-1 sm:mt-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
                      Recomendación Principal · {principal.codigo_anatomico || principal.tiempo_entrega}
                    </span>
                    <h4 className="mt-1 text-lg font-extrabold text-slate-900">
                      {principal.nombre}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {principal.descripcion_corta}
                    </p>
                    <p className="mt-2.5 text-lg font-extrabold text-slate-900">
                      {principal.precio_cop > 0
                        ? formatCOP(principal.precio_cop)
                        : "Cotización personalizada según medidas"}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {principal.linea === "a_medida" ? (
                        <button
                          type="button"
                          onClick={() => onScheduleMeasure(principal)}
                          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-900"
                        >
                          <CalendarCheck className="h-4 w-4" />
                          Agendar Toma de Medidas
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddCommercialToCart(principal)}
                          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          Comprar con Bold
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onInspectProduct(principal)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-stone-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Ver ficha clínica
                      </button>
                    </div>
                  </div>
                </div>

                {/* Cierre suave + Alternativa */}
                <div className="flex flex-col justify-between gap-4 lg:col-span-4">
                  {alternativa && (
                    <div className="rounded-2xl border border-stone-200 bg-white p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Segunda opción compatible
                      </span>
                      <p className="mt-1 text-sm font-bold text-slate-900">
                        {alternativa.nombre}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {alternativa.precio_cop > 0
                          ? formatCOP(alternativa.precio_cop)
                          : "Cotización personalizada"}
                      </p>
                      <button
                        type="button"
                        onClick={() => onInspectProduct(alternativa)}
                        className="mt-2.5 text-xs font-bold text-teal-800 hover:underline"
                      >
                        Revisar detalles &rarr;
                      </button>
                    </div>
                  )}

                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-950">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      ¿Prefieres validar tu fórmula antes?
                    </p>
                    <p className="mt-1 text-xs text-emerald-900">
                      Envíanos foto por WhatsApp y te confirmamos la prenda exacta en minutos.
                    </p>
                    <a
                      href={buildWhatsAppUrl(
                        `Hola Elastimedias, completé el diagnóstico para "${principal.nombre}" y quiero validar mi caso.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Validar por WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
