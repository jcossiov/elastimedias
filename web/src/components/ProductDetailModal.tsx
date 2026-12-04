import { useEffect, useId, useRef, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  MessageCircle,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { buildWhatsAppUrl, formatCOP } from "../lib/cocoClient";
import type { Producto } from "../types";

interface ProductDetailModalProps {
  producto: Producto | null;
  onClose: () => void;
  onScheduleMeasure: (producto: Producto) => void;
  onAddToCart: (producto: Producto, talla: string) => void;
}

export function ProductDetailModal({
  producto,
  onClose,
  onScheduleMeasure,
  onAddToCart,
}: ProductDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [showRear, setShowRear] = useState(false);
  const [selectedTalla, setSelectedTalla] = useState("M");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (producto) {
      setShowRear(false);
      setSelectedTalla(producto.tallas_disponibles[0] || "M");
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

  const activeImage =
    showRear && producto.imagen_post_url ? producto.imagen_post_url : producto.imagen_url;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-full max-w-3xl rounded-3xl border border-stone-200 bg-white p-0 shadow-2xl open:block"
    >
      <div className="flex items-center justify-between border-b border-stone-200 bg-[#FAF8F5] px-6 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-teal-100 px-3 py-0.5 text-xs font-bold text-teal-900">
            {producto.linea === "a_medida"
              ? "Confección Clínica a Medida"
              : "Línea Comercial por Talla"}
          </span>
          {producto.codigo_anatomico && (
            <span className="rounded-full bg-stone-200 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-800">
              {producto.codigo_anatomico}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar ficha técnica"
          className="rounded-lg p-2 text-slate-500 hover:bg-stone-200 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[82vh] overflow-y-auto p-6 sm:p-8">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Imagen y selector frontal/posterior */}
          <div className="space-y-3 md:col-span-5">
            {activeImage ? (
              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF8F5]">
                <img
                  src={activeImage}
                  alt={producto.nombre}
                  width={480}
                  height={480}
                  className="aspect-square w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-square items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-[#FAF8F5] p-6 text-center text-xs font-semibold text-slate-500">
                Prenda confeccionada a medida · Elastimedias
              </div>
            )}

            {producto.imagen_post_url && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowRear(false)}
                  aria-pressed={!showRear}
                  className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold ${
                    !showRear
                      ? "border-teal-700 bg-teal-50 text-teal-900"
                      : "border-stone-300 bg-white text-slate-700"
                  }`}
                >
                  Vista frontal
                </button>
                <button
                  type="button"
                  onClick={() => setShowRear(true)}
                  aria-pressed={showRear}
                  className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold ${
                    showRear
                      ? "border-teal-700 bg-teal-50 text-teal-900"
                      : "border-stone-300 bg-white text-slate-700"
                  }`}
                >
                  Vista posterior
                </button>
              </div>
            )}
          </div>

          {/* Especificaciones clínicas */}
          <div className="flex flex-col justify-between space-y-5 md:col-span-7">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-500">{producto.sku}</span>
                {producto.etapa_uso && (
                  <span className="text-xs font-semibold text-teal-800">
                    {producto.etapa_uso}
                  </span>
                )}
              </div>

              <h1 id={titleId} className="text-2xl font-extrabold text-slate-900">
                {producto.nombre}
              </h1>

              <div className="text-2xl font-extrabold text-slate-900">
                {producto.precio_cop > 0 ? (
                  <span>{formatCOP(producto.precio_cop)}</span>
                ) : (
                  <span className="text-lg text-teal-800">
                    Cotización según medidas y fórmula médica
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-slate-700">
                {producto.descripcion_corta}
              </p>

              {producto.descripcion_clinica && (
                <p className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-slate-700">
                  <strong>Indicación clínica:</strong> {producto.descripcion_clinica}
                </p>
              )}

              <dl className="grid gap-2.5 pt-1 text-xs sm:grid-cols-2">
                {producto.compresion && (
                  <div className="rounded-xl border border-stone-200 p-3">
                    <dt className="font-semibold text-slate-500">Compresión</dt>
                    <dd className="mt-0.5 font-bold text-slate-900">{producto.compresion}</dd>
                  </div>
                )}
                <div className="rounded-xl border border-stone-200 p-3">
                  <dt className="flex items-center gap-1 font-semibold text-slate-500">
                    <Clock className="h-3.5 w-3.5" /> Entrega
                  </dt>
                  <dd className="mt-0.5 font-bold text-slate-900">{producto.tiempo_entrega}</dd>
                </div>
                <div className="rounded-xl border border-stone-200 p-3 sm:col-span-2">
                  <dt className="font-semibold text-slate-500">Tejido y confección</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">{producto.material}</dd>
                </div>
              </dl>

              {producto.linea === "generica" && (
                <div className="pt-1">
                  <span className="mb-1.5 block text-xs font-bold text-slate-800">
                    Selecciona tu talla:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {producto.tallas_disponibles.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTalla(t)}
                        aria-pressed={selectedTalla === t}
                        className={`min-h-10 min-w-11 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                          selectedTalla === t
                            ? "bg-slate-900 text-white"
                            : "border border-stone-300 bg-white text-slate-700 hover:bg-stone-100"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5 rounded-xl bg-teal-50/70 p-3 text-xs text-teal-950">
                <p className="flex items-center gap-1.5 font-semibold">
                  <Ruler className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                  {producto.linea === "a_medida"
                    ? "No uses tu talla de ropa común: tomamos tus medidas reales en camilla, a domicilio o por videollamada."
                    : "Cambios por talla disponibles presentando la prenda sin uso y en su empaque original."}
                </p>
                <p className="flex items-center gap-1.5 text-teal-900">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                  Atención clínica directa en Edificio Comedal · Cons. 1501, Medellín.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 border-t border-stone-200 pt-4 sm:flex-row">
              {producto.linea === "a_medida" ? (
                <button
                  type="button"
                  onClick={() => {
                    const current = producto;
                    dialogRef.current?.close();
                    onScheduleMeasure(current);
                  }}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white hover:bg-teal-800"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Agendar Toma de Medidas
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const current = producto;
                    dialogRef.current?.close();
                    onAddToCart(current, selectedTalla);
                  }}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Agregar al carrito (Talla {selectedTalla})
                </button>
              )}

              <a
                href={buildWhatsAppUrl(
                  `Hola Elastimedias, quiero asesoría / enviar mi fórmula para: ${producto.nombre} (${producto.sku}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-emerald-600 px-4 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                <MessageCircle className="h-4 w-4" />
                Asesoría / Fórmula
              </a>
            </div>

            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
              Datos protegidos bajo Ley 1581 de 2012 · Respaldo +23 años.
            </p>
          </div>
        </div>
      </div>
    </dialog>
  );
}

