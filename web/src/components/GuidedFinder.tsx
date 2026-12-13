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
            "Para descanso diario, docencia o viajes sin fórmula médica, puedes comprar directo en línea y recibir en 1 a 2 días hábiles.",
        }
      : necesidad === "postop"
      ? {
          nivel: "Compresión Postquirúrgica Graduada",
          titulo: "Tu camino ideal: Faja Postquirúrgica a Medida",
          mensaje:
            "En postoperatorio, una prenda estándar que enrolle retrasa tu recuperación. Confeccionamos sobre tus medidas reales en 5 a 8 días hábiles.",
        }
      : necesidad === "ortesis"
      ? {
          nivel: "Presoterapia Clínica Especializada",
          titulo: "Tu camino ideal: Órtesis Anatómica a Medida",
          mensaje:
            "Elaboramos guantes, manoplas, máscaras y fundas para muñón adaptadas milimétricamente a la fórmula de tu especialista.",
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
    <div
      id="buscador-clinico"
      className="scroll-reveal mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6"
    >
      <div className="em-card overflow-hidden rounded-3xl">
        {/* Encabezado limpio con indicador minimalista */}
        <div className="em-card-soft em-divider flex flex-wrap items-center justify-between gap-4 border-x-0 border-t-0 px-6 py-6 sm:px-10">
          <div>
            <span className="em-kicker-accent inline-flex items-center gap-1.5">
              <Stethoscope className="h-3.5 w-3.5" />
              Orientación Clínica Personalizada
            </span>
            <h2
              id="finder-heading"
              className="em-heading mt-1.5 text-2xl sm:text-3xl"
            >
              Te ayudamos a elegir <em className="em-accent font-normal italic">sin adivinar</em>
            </h2>
            <p className="em-muted mt-2 max-w-2xl text-xs leading-relaxed sm:text-sm">
              Te guiamos para elegir la prenda adecuada. Recuerda seguir siempre la prescripción de tu médico tratante, especialmente si presentas dolor severo, cambios importantes de coloración/temperatura en el pie, heridas abiertas o problemas circulatorios arteriales.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="em-muted text-xs font-medium">
              {step < 4 ? `Paso ${step} de 3` : "Recomendación lista"}
            </span>
            <div className="flex gap-1.5" aria-hidden>
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    step >= n
                      ? "w-6 bg-[var(--em-accent)]"
                      : "w-3 bg-[var(--em-tag-bg)]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          {step === 1 && (
            <div className="space-y-6">
              <h3 className="em-ink text-lg font-medium sm:text-xl">
                ¿Qué molestia o indicación clínica quieres atender hoy?
              </h3>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {(
                  [
                    {
                      id: "vascular",
                      title: "Várices, pesadez o hinchazón en piernas",
                      desc: "Terapia compresiva vascular y linfática para miembros inferiores.",
                    },
                    {
                      id: "postop",
                      title: "Recuperación postquirúrgica y fajas médicas",
                      desc: "Soporte postoperatorio para cirugía plástica, abdominal, reconstructiva o postparto.",
                    },
                    {
                      id: "ortesis",
                      title: "Cicatrices, quemaduras, amputaciones o linfedema superior",
                      desc: "Órtesis a medida: mangas, guanteletes, máscaras faciales y fundas para muñón.",
                    },
                    {
                      id: "prevencion",
                      title: "Prevención diaria (docentes, oficina o viajes)",
                      desc: "Compresión suave (15-20 mmHg) para jornadas prolongadas de pie o sentado.",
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
                    className={`em-card-soft em-card-interactive group flex flex-col justify-between rounded-2xl p-5 text-left ${
                      necesidad === item.id ? "ring-1 ring-[var(--em-accent)]" : ""
                    }`}
                  >
                    <div>
                      <span className="em-ink block text-sm font-bold group-hover:text-[var(--em-accent)]">
                        {item.title}
                      </span>
                      <span className="em-muted mt-1.5 block text-xs leading-relaxed">
                        {item.desc}
                      </span>
                    </div>
                    <span className="em-accent mt-4 inline-flex items-center gap-1.5 text-xs font-semibold">
                      Continuar
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <h3 className="em-ink text-lg font-medium sm:text-xl">
                  ¿Cuentas con fórmula médica o remisión?
                </h3>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="em-muted inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition hover:text-[var(--em-ink)]"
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
                  className="em-card-soft em-card-interactive group rounded-2xl p-6 text-left"
                >
                  <span className="em-ink block text-base font-bold group-hover:text-[var(--em-accent)]">
                    Sí, tengo fórmula o indicación médica
                  </span>
                  <span className="em-muted mt-2 block text-xs leading-relaxed">
                    Te orientamos sobre el gradiente exacto (20–30 o 30–40 mmHg) y tomamos tus medidas en consultorio, a domicilio o por videollamada.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFormula("sin_formula");
                    setStep(3);
                  }}
                  className="em-card-soft em-card-interactive group rounded-2xl p-6 text-left"
                >
                  <span className="em-ink block text-base font-bold group-hover:text-[var(--em-accent)]">
                    No, busco prevención o asesoría directa
                  </span>
                  <span className="em-muted mt-2 block text-xs leading-relaxed">
                    Te mostramos si te conviene nuestra línea por talla de despacho inmediato o una valoración personalizada.
                  </span>
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <h3 className="em-ink text-lg font-medium sm:text-xl">
                  ¿Qué zona del cuerpo necesita soporte?
                </h3>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="em-muted inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition hover:text-[var(--em-ink)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Atrás
                </button>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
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
                    className="em-card-soft em-card-interactive group rounded-2xl p-5 text-left"
                  >
                    <span className="em-ink block text-sm font-bold group-hover:text-[var(--em-accent)]">
                      {item.title}
                    </span>
                    <span className="em-muted mt-1 block text-xs">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && principal && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="em-tag inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold">
                  <Sparkles className="h-3.5 w-3.5" />
                  {guiaClinica.nivel}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="em-muted inline-flex items-center gap-1.5 text-xs font-medium transition hover:text-[var(--em-ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Volver a consultar
                </button>
              </div>

              <div>
                <h3 className="em-heading text-2xl">
                  {guiaClinica.titulo}
                </h3>
                <p className="em-muted mt-1.5 text-sm leading-relaxed">{guiaClinica.mensaje}</p>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="em-card-soft flex min-w-0 flex-col justify-between rounded-2xl p-5 ring-1 ring-[var(--em-accent)]/40 sm:flex-row sm:items-center sm:gap-6 lg:col-span-8">
                  {principal.imagen_url && (
                    <img
                      src={principal.imagen_url}
                      alt={principal.nombre}
                      width={180}
                      height={180}
                      className="h-44 w-full rounded-xl border border-[var(--em-border)] object-cover object-top sm:h-44 sm:w-44 sm:shrink-0"
                    />
                  )}
                  <div className="mt-4 flex-1 sm:mt-0">
                    <span className="em-kicker-accent">
                      {principal.codigo_anatomico || principal.tiempo_entrega}
                    </span>
                    <h4 className="em-ink mt-1.5 text-lg font-bold">
                      {principal.nombre}
                    </h4>
                    <p className="em-muted mt-1.5 text-xs leading-relaxed">
                      {principal.descripcion_corta}
                    </p>
                    <p className="em-ink mt-3 font-display text-xl font-medium">
                      {principal.precio_cop > 0
                        ? formatCOP(principal.precio_cop)
                        : "Cotización personalizada según medidas"}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {principal.linea === "a_medida" ? (
                        <button
                          type="button"
                          onClick={() => onScheduleMeasure(principal)}
                          className="em-btn-action inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                        >
                          <CalendarCheck className="h-4 w-4" />
                          Agendar Toma de Medidas
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddCommercialToCart(principal)}
                          className="em-btn-action inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          Agregar al carrito
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onInspectProduct(principal)}
                        className="em-btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Ver ficha
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex min-w-0 flex-col justify-between gap-4 lg:col-span-4">
                  {alternativa && (
                    <div className="em-card rounded-2xl p-4">
                      <span className="em-kicker">Alternativa</span>
                      <p className="em-ink mt-1.5 text-sm font-bold">
                        {alternativa.nombre}
                      </p>
                      <p className="em-muted mt-0.5 text-xs">
                        {alternativa.precio_cop > 0
                          ? formatCOP(alternativa.precio_cop)
                          : "Cotización personalizada"}
                      </p>
                      <button
                        type="button"
                        onClick={() => onInspectProduct(alternativa)}
                        className="em-accent mt-2.5 text-xs font-semibold hover:underline"
                      >
                        Revisar detalles &rarr;
                      </button>
                    </div>
                  )}

                  <div className="rounded-2xl border border-emerald-500/25 bg-emerald-50/80 p-4 dark:border-emerald-400/25 dark:bg-emerald-950/45">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-950 dark:text-emerald-100">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ¿Prefieres validar tu fórmula antes?
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-900 dark:text-emerald-200/90">
                      Envíanos foto por WhatsApp y te confirmamos la prenda exacta en minutos.
                    </p>
                    <a
                      href={buildWhatsAppUrl(
                        `Hola Elastimedias, completé el diagnóstico para "${principal.nombre}" y quiero validar mi caso.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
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
    </div>
  );
}
