import { useId } from "react";
import { ArrowRight, Award, Building2, CheckCircle2, HeartHandshake, ShieldCheck } from "lucide-react";

const VALORES = [
  {
    titulo: "Responsabilidad",
    desc: "Cada prenda nace bajo criterio médico para proteger tu retorno venoso y recuperación real.",
  },
  {
    titulo: "Servicio",
    desc: "Acompañamiento humano antes, durante y después de tu toma de medidas en sede, domicilio o video.",
  },
  {
    titulo: "Respeto",
    desc: "Escuchamos tu diagnóstico y adaptamos cada costura a tu anatomía sin fórmulas genéricas.",
  },
  {
    titulo: "Calidad",
    desc: "Lycra Powernet (82/18) de alta contención, costura plana y acabados que no lastiman ni enrollan.",
  },
] as const;

const ALIANZAS = [
  {
    entidad: "Alcaldía de Medellín & Cámara de Comercio",
    detalle: "Respaldo Programa e-Pymes",
  },
  {
    entidad: "Convenios Magisterio & Fondo de Salud",
    detalle: "Atención directa a docentes y beneficiarios",
  },
  {
    entidad: "Universidad de Antioquia",
    detalle: "Trayectoria en atención institucional",
  },
  {
    entidad: "EPS & Especialistas Vasculares",
    detalle: "Remisión clínica y presoterapia a medida",
  },
  {
    entidad: "Pacientes particulares fidelizados con Elastimedias",
    detalle: "Acompañamiento continuo y confianza construida por más de 25 años",
  },
] as const;

export function BrandStoryAndAlliances() {
  const headingId = useId();

  return (
    <section
      id="nosotros"
      aria-labelledby={headingId}
      className="em-band-mint-center scroll-reveal py-24"
    >
      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6">
        {/* Bloque 1: Fotografía editorial real + Narrativa +25 años + Misión / Visión */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 lg:col-span-5">
            <div className="em-card overflow-hidden rounded-3xl p-3">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src="./images/oficio-elastimedias.webp"
                  alt="Medias de compresión médica Elastimedias con puntera abierta elaboradas a medida en Medellín"
                  width={584}
                  height={756}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="px-3 pb-2 pt-4">
                <p className="em-ink font-display text-lg font-normal leading-snug">
                  +25 años confeccionando <em className="em-accent italic">precisión</em> clínica
                </p>
                <p className="em-kicker mt-1">
                  Elastimedias LTDA · Medellín, Colombia
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-7 lg:col-span-7">
            <div>
              <span className="em-kicker-accent inline-flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5" />
                Nuestro Oficio &amp; Trayectoria
              </span>
              <h2 id={headingId} className="em-heading mt-2 text-3xl sm:text-4xl">
                Más de 25 años transformando fórmulas médicas en <em className="em-accent font-normal italic">bienestar diario</em>
              </h2>
              <p className="em-muted mt-3 text-sm leading-relaxed">
                En <strong className="em-ink font-semibold">Elastimedias LTDA</strong> combinamos experiencia textil clínica y trato humano en Medellín para crear prendas elásticas de uso médico en las que miles de pacientes y especialistas confían su recuperación.
              </p>
            </div>

            {/* Misión & Visión High-Ticket */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="em-card rounded-2xl p-6">
                <span className="em-kicker-accent">Misión</span>
                <p className="em-ink-soft mt-2.5 text-sm leading-relaxed">
                  Elaboramos prendas médicas a medida con rigor técnico y calidez humana para aliviar, prevenir y mejorar de forma real la salud vascular y la calidad de vida de cada paciente.
                </p>
              </div>
              <div className="em-card rounded-2xl p-6">
                <span className="em-kicker-accent">Visión</span>
                <p className="em-ink-soft mt-2.5 text-sm leading-relaxed">
                  Consolidarnos como el atelier clínico referente en Colombia en compresión médica personalizada, reconocidos por nuestra exactitud anatómica, servicio cercano y resultados terapéuticos comprobados.
                </p>
              </div>
            </div>

            {/* 4 Valores */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {VALORES.map((val) => (
                <div key={val.titulo} className="em-card-soft rounded-2xl p-4">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="em-accent h-4 w-4 shrink-0" />
                    <h3 className="em-ink text-sm font-bold">{val.titulo}</h3>
                  </div>
                  <p className="em-muted mt-1.5 text-xs leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bloque 2: Alianzas y Respaldo Institucional */}
        <div className="em-card rounded-3xl p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="em-kicker-accent inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" />
                Alianzas &amp; Respaldo Institucional
              </span>
              <h3 className="em-heading mt-2 text-2xl sm:text-3xl">
                Confianza clínica respaldada por <em className="em-accent font-normal italic">instituciones y convenios</em>
              </h3>
            </div>
            <a
              href="#buscador-clinico"
              className="em-btn-action inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
            >
              Validar mi convenio o fórmula
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ALIANZAS.map((item) => (
              <div
                key={item.entidad}
                className="em-card-soft flex flex-col justify-between rounded-2xl p-5"
              >
                <div className="em-tag inline-flex h-9 w-9 items-center justify-center rounded-xl">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="mt-4">
                  <p className="em-ink text-sm font-bold leading-snug">
                    {item.entidad}
                  </p>
                  <p className="em-muted mt-1 text-xs leading-relaxed">
                    {item.detalle}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="em-muted mt-6 flex items-center gap-2 text-xs">
            <HeartHandshake className="em-accent h-4 w-4 shrink-0" />
            Atendemos tanto a pacientes particulares como a usuarios remitidos por convenios institucionales, aseguradoras y médicos vasculares o cirujanos plásticos.
          </p>
        </div>
      </div>
    </section>
  );
}
