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
      className="m-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl open:block"
    >
      <div className="flex items-start justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
        <div>
          <span className="inline-block rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
            Línea Personalizada a Medida
          </span>
          <h1 id={titleId} className="mt-1 text-lg font-bold text-slate-900">
            {producto.nombre}
          </h1>
          <p className="text-sm text-slate-600">
            {producto.precio_cop > 0 ? (
              <>
                Valor estimado:{" "}
                <strong className="text-slate-900">{formatCOP(producto.precio_cop)}</strong>
              </>
            ) : (
              <strong className="text-teal-800">Cotización personalizada según medidas</strong>
            )}{" "}
            · Entrega: {producto.tiempo_entrega}
          </p>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar ventana"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[78vh] overflow-y-auto p-6">
        {resultado ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              ¡Solicitud registrada! ({resultado.codigo_pedido})
            </h2>
            <p className="text-sm text-slate-600">
              Tus datos quedaron guardados de forma segura en <strong>Elastimedias</strong>. Envíanos el resumen por WhatsApp para confirmar la hora exacta de tu toma de medidas{resultado.boldUrl ? " o adelanta el 50% con Bold" : ""}.
            </p>
            <div className="flex flex-col gap-3 pt-2">
              <a
                href={resultado.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Confirmar cita por WhatsApp
                <ExternalLink className="h-4 w-4" />
              </a>
              {resultado.boldUrl && (
                <a
                  href={resultado.boldUrl}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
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
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {errorMsg}
              </div>
            )}

            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-slate-800">
                ¿Dónde prefieres la toma de medidas? *
              </legend>
              <div className="grid gap-2 sm:grid-cols-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 p-3 text-sm has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50">
                  <input
                    type="radio"
                    name="modalidad"
                    value="consultorio_comedal"
                    checked={modalidad === "consultorio_comedal"}
                    onChange={() => setModalidad("consultorio_comedal")}
                    className="accent-teal-600"
                  />
                  <MapPin className="h-4 w-4 shrink-0 text-teal-700" />
                  <span>Ed. Comedal</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 p-3 text-sm has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50">
                  <input
                    type="radio"
                    name="modalidad"
                    value="domicilio"
                    checked={modalidad === "domicilio"}
                    onChange={() => setModalidad("domicilio")}
                    className="accent-teal-600"
                  />
                  <CalendarCheck className="h-4 w-4 shrink-0 text-teal-700" />
                  <span>Domicilio</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 p-3 text-sm has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50">
                  <input
                    type="radio"
                    name="modalidad"
                    value="videollamada"
                    checked={modalidad === "videollamada"}
                    onChange={() => setModalidad("videollamada")}
                    className="accent-teal-600"
                  />
                  <Video className="h-4 w-4 shrink-0 text-teal-700" />
                  <span>Videollamada</span>
                </label>
              </div>
            </fieldset>

            <div>
              <label htmlFor="m-nombre" className="mb-1 block text-sm font-medium text-slate-800">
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
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900"
                placeholder="Ej. María Restrepo"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="m-tel" className="mb-1 block text-sm font-medium text-slate-800">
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
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900"
                  placeholder="300 000 0000"
                />
              </div>

              <div>
                <label htmlFor="m-doc" className="mb-1 block text-sm font-medium text-slate-800">
                  Cédula (opcional)
                </label>
                <input
                  id="m-doc"
                  name="documento"
                  type="text"
                  inputMode="numeric"
                  value={documento}
                  onChange={(e) => setDocumento(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900"
                  placeholder="Número de documento"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="m-email" className="mb-1 block text-sm font-medium text-slate-800">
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
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900"
                  placeholder="correo@ejemplo.com"
                />
              </div>

              <div>
                <label htmlFor="m-seg" className="mb-1 block text-sm font-medium text-slate-800">
                  Convenio / Tipo de paciente
                </label>
                <select
                  id="m-seg"
                  name="segmento"
                  value={segmento}
                  onChange={(e) => setSegmento(e.target.value as SegmentoCliente)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900"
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
              <label htmlFor="m-notas" className="mb-1 block text-sm font-medium text-slate-800">
                ¿Tienes fórmula médica, horario preferido o dirección para domicilio?
              </label>
              <textarea
                id="m-notas"
                name="notas"
                rows={2}
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900"
                placeholder="Ej. Fórmula de cirugía vascular, prefiero horario en la mañana..."
              />
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <input
                id="m-ley1581"
                type="checkbox"
                checked={consentimiento}
                onChange={(e) => setConsentimiento(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-teal-600"
                required
              />
              <label htmlFor="m-ley1581" className="text-xs leading-relaxed text-slate-700">
                Autorizo a <strong>Elastimedias Ltda.</strong> el tratamiento de mis datos personales y de contacto para agendar mi toma de medidas y confección, conforme a la <strong>Ley 1581 de 2012</strong>.
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="min-h-12 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-12 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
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

