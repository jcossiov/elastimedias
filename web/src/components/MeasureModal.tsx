import { useEffect, useId, useRef, useState } from "react";
import { CalendarCheck, CheckCircle2, ExternalLink, MapPin, Video, X } from "lucide-react";
import {
  buildWhatsAppUrl,
  crearLinkPagoBold,
  formatCOP,
  registrarSolicitudCoco,
} from "../lib/cocoClient";
import type { ModalidadMedidas, Producto, SegmentoCliente } from "../types";

interface MeasureModalProps {
  producto: Producto | null;
  onClose: () => void;
}

export function MeasureModal({ producto, onClose }: MeasureModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const errorId = useId();

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [documento, setDocumento] = useState("");
  const [email, setEmail] = useState("");
  const [segmento, setSegmento] = useState<SegmentoCliente>("particular");
  const [modalidad, setModalidad] = useState<ModalidadMedidas>("consultorio_comedal");
  const [notas, setNotas] = useState("");
  const [consentimiento, setConsentimiento] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [resultado, setResultado] = useState<{
    codigo_pedido: string;
    whatsappUrl: string;
    boldUrl?: string;
  } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (producto) {
      setResultado(null);
      setErrorMsg("");
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [producto]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  if (!producto) {
    return <dialog ref={dialogRef} aria-labelledby={titleId} className="hidden" />;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!producto) return;
    setErrorMsg("");

    if (!consentimiento) {
      setErrorMsg("Debes autorizar el tratamiento de datos personales (Ley 1581 de 2012) para continuar.");
      return;
    }

    setSubmitting(true);
    try {
      const reg = await registrarSolicitudCoco({
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        email: email.trim() || undefined,
        documento: documento.trim() || undefined,
        segmento,
        consentimiento,
        linea: "a_medida",
        modalidad_medidas: modalidad,
        items: [
          {
            producto_id: producto.id,
            sku: producto.sku,
            nombre: producto.nombre,
            talla: "A Medida",
            cantidad: 1,
            precio_cop: producto.precio_cop,
          },
        ],
        total_cop: producto.precio_cop,
        notas: notas.trim() || undefined,
      });

      const modalidadTexto =
        modalidad === "consultorio_comedal"
          ? "Consultorio Ed. Comedal (Cons. 1501)"
          : modalidad === "domicilio"
          ? "Toma de medidas a Domicilio"
          : "Asesoría y medidas por Videollamada";

      const msg = [
        `Hola Elastimedias, acabo de registrar mi solicitud *${reg.codigo_pedido}* en elastimedias.com:`,
        `• *Prenda:* ${producto.nombre}`,
        `• *Modalidad:* ${modalidadTexto}`,
        `• *Paciente:* ${nombre.trim()}`,
        `• *Teléfono:* ${telefono.trim()}`,
        notas.trim() ? `• *Notas:* ${notas.trim()}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      let boldUrl: string | undefined;
      if (producto.precio_cop > 0) {
        const bold = await crearLinkPagoBold({
          pedido_id: reg.pedido_id,
          codigo_pedido: reg.codigo_pedido,
          monto_cop: Math.round(producto.precio_cop * 0.5),
          descripcion: `Anticipo 50% ${producto.nombre} (${reg.codigo_pedido})`,
        });
        boldUrl = bold.link_pago_url;
      }

      setResultado({
        codigo_pedido: reg.codigo_pedido,
        whatsappUrl: buildWhatsAppUrl(msg),
        boldUrl,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "No pudimos registrar la solicitud. Intenta de nuevo."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="em-modal m-auto w-[calc(100vw-1.5rem)] max-w-xl rounded-3xl p-0 shadow-2xl open:block"
    >
      <div className="em-card-soft em-divider flex items-start justify-between border-x-0 border-t-0 px-6 py-4">
        <div>
          <span className="em-tag inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold">
            Línea Personalizada a Medida
          </span>
          <h1 id={titleId} className="em-heading mt-1.5 text-xl">
            {producto.nombre}
          </h1>
          <p className="em-muted mt-0.5 text-sm">
            {producto.precio_cop > 0 ? (
              <>
                Valor estimado:{" "}
                <strong className="em-ink">{formatCOP(producto.precio_cop)}</strong>
              </>
            ) : (
              <strong className="em-accent">Cotización personalizada según medidas</strong>
            )}{" "}
            · Entrega: {producto.tiempo_entrega}
          </p>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar ventana"
          className="em-muted rounded-full p-2 transition hover:bg-[var(--em-tag-bg)] hover:text-[var(--em-ink)]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[78vh] overflow-y-auto p-6">
        {resultado ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="em-heading text-2xl">
              ¡Solicitud registrada! ({resultado.codigo_pedido})
            </h2>
            <p className="em-muted text-sm leading-relaxed">
              Tus datos quedaron guardados de forma segura en <strong className="em-ink">Elastimedias</strong>. Envíanos el resumen por WhatsApp para confirmar la hora exacta de tu toma de medidas{resultado.boldUrl ? " o adelanta el 50% con Bold" : ""}.
            </p>
            <div className="flex flex-col gap-3 pt-2">
              <a
                href={resultado.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Confirmar cita por WhatsApp
                <ExternalLink className="h-4 w-4" />
              </a>
              {resultado.boldUrl && (
                <a
                  href={resultado.boldUrl}
                  className="em-btn-outline inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                >
                  Pagar anticipo 50% ({formatCOP(Math.round(producto.precio_cop * 0.5))}) con Bold
                </a>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
            {errorMsg && (
              <div
                id={errorId}
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
              >
                {errorMsg}
              </div>
            )}

            <fieldset className="space-y-2">
              <legend className="em-ink text-sm font-semibold">
                ¿Dónde prefieres la toma de medidas? *
              </legend>
              <div className="grid gap-2 sm:grid-cols-3">
                <label className="em-card-soft em-ink flex cursor-pointer items-center gap-2 rounded-xl p-3 text-sm transition has-[:checked]:ring-2 has-[:checked]:ring-[var(--em-accent)]">
                  <input
                    type="radio"
                    name="modalidad"
                    value="consultorio_comedal"
                    checked={modalidad === "consultorio_comedal"}
                    onChange={() => setModalidad("consultorio_comedal")}
                    className="accent-[#1f5f73] dark:accent-[#a9cdd9]"
                  />
                  <MapPin className="em-accent h-4 w-4 shrink-0" />
                  <span>Ed. Comedal</span>
                </label>

                <label className="em-card-soft em-ink flex cursor-pointer items-center gap-2 rounded-xl p-3 text-sm transition has-[:checked]:ring-2 has-[:checked]:ring-[var(--em-accent)]">
                  <input
                    type="radio"
                    name="modalidad"
                    value="domicilio"
                    checked={modalidad === "domicilio"}
                    onChange={() => setModalidad("domicilio")}
                    className="accent-[#1f5f73] dark:accent-[#a9cdd9]"
                  />
                  <CalendarCheck className="em-accent h-4 w-4 shrink-0" />
                  <span>Domicilio</span>
                </label>

                <label className="em-card-soft em-ink flex cursor-pointer items-center gap-2 rounded-xl p-3 text-sm transition has-[:checked]:ring-2 has-[:checked]:ring-[var(--em-accent)]">
                  <input
                    type="radio"
                    name="modalidad"
                    value="videollamada"
                    checked={modalidad === "videollamada"}
                    onChange={() => setModalidad("videollamada")}
                    className="accent-[#1f5f73] dark:accent-[#a9cdd9]"
                  />
                  <Video className="em-accent h-4 w-4 shrink-0" />
                  <span>Videollamada</span>
                </label>
              </div>
            </fieldset>

            <div>
              <label htmlFor="m-nombre" className="em-ink mb-1 block text-sm font-medium">
                Nombre completo del paciente <span aria-hidden="true">*</span>
              </label>
              <input
                id="m-nombre"
                name="nombre"
                type="text"
                required
                autoComplete="name"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="em-input w-full rounded-xl px-3.5 py-2.5"
                placeholder="Ej. María Restrepo"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="m-tel" className="em-ink mb-1 block text-sm font-medium">
                  WhatsApp / Teléfono <span aria-hidden="true">*</span>
                </label>
                <input
                  id="m-tel"
                  name="telefono"
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  className="em-input w-full rounded-xl px-3.5 py-2.5"
                  placeholder="300 000 0000"
                />
              </div>

              <div>
                <label htmlFor="m-doc" className="em-ink mb-1 block text-sm font-medium">
                  Cédula (opcional)
                </label>
                <input
                  id="m-doc"
                  name="documento"
                  type="text"
                  inputMode="numeric"
                  value={documento}
                  onChange={(e) => setDocumento(e.target.value)}
                  className="em-input w-full rounded-xl px-3.5 py-2.5"
                  placeholder="Número de documento"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="m-email" className="em-ink mb-1 block text-sm font-medium">
                  Correo electrónico (opcional)
                </label>
                <input
                  id="m-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="em-input w-full rounded-xl px-3.5 py-2.5"
                  placeholder="correo@ejemplo.com"
                />
              </div>

              <div>
                <label htmlFor="m-seg" className="em-ink mb-1 block text-sm font-medium">
                  Convenio / Tipo de paciente
                </label>
                <select
                  id="m-seg"
                  name="segmento"
                  value={segmento}
                  onChange={(e) => setSegmento(e.target.value as SegmentoCliente)}
                  className="em-input w-full rounded-xl px-3.5 py-2.5"
                >
                  <option value="particular">Paciente Particular</option>
                  <option value="fomag_magisterio">FOMAG / Magisterio</option>
                  <option value="udea">Universidad de Antioquia</option>
                  <option value="compensar">Compensar / Caja</option>
                  <option value="b2b_eps">Otra EPS / Institución</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="m-notas" className="em-ink mb-1 block text-sm font-medium">
                ¿Tienes fórmula médica, horario preferido o dirección para domicilio?
              </label>
              <textarea
                id="m-notas"
                name="notas"
                rows={2}
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                className="em-input w-full rounded-xl px-3.5 py-2.5"
                placeholder="Ej. Fórmula de cirugía vascular, prefiero horario en la mañana..."
              />
            </div>

            <div className="em-card-soft flex items-start gap-3 rounded-xl p-3">
              <input
                id="m-ley1581"
                type="checkbox"
                checked={consentimiento}
                onChange={(e) => setConsentimiento(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#1f5f73] dark:accent-[#a9cdd9]"
                required
              />
              <label htmlFor="m-ley1581" className="em-muted text-xs leading-relaxed">
                Autorizo a <strong className="em-ink">Elastimedias Ltda.</strong> el tratamiento de mis datos personales y de contacto para agendar mi toma de medidas y confección, conforme a la <strong className="em-ink">Ley 1581 de 2012</strong>.
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="em-btn-outline min-h-12 rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="em-btn-action min-h-12 rounded-xl px-6 py-2.5 text-sm font-semibold"
              >
                {submitting ? "Registrando..." : "Registrar Cita de Medidas"}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
