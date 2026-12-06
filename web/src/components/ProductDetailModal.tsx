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
      className="em-modal m-auto w-[calc(100vw-1.5rem)] max-w-3xl rounded-3xl p-0 shadow-2xl open:block"
    >
      <div className="em-card-soft em-divider flex items-center justify-between border-x-0 border-t-0 px-6 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="em-tag rounded-full px-3 py-1 text-xs font-semibold">
            {producto.linea === "a_medida"
              ? "Confección Clínica a Medida"
              : "Línea Comercial por Talla"}
          </span>
          {producto.codigo_anatomico && (
            <span className="em-card em-ink-soft rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold">
              {producto.codigo_anatomico}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar ficha técnica"
          className="em-muted rounded-full p-2 transition hover:bg-[var(--em-tag-bg)] hover:text-[var(--em-ink)]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[82vh] overflow-y-auto p-6 sm:p-8">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Imagen y selector frontal/posterior */}
          <div className="space-y-3 md:col-span-5">
            {activeImage ? (
              <div className="em-card-soft overflow-hidden rounded-2xl">
                <img
                  src={activeImage}
                  alt={producto.nombre}
                  width={480}
                  height={480}
                  className="aspect-square w-full object-cover"
                />
              </div>
            ) : (
              <div className="em-card-soft em-muted flex aspect-square items-center justify-center rounded-2xl border-dashed p-6 text-center text-xs font-semibold">
                Prenda confeccionada a medida · Elastimedias
              </div>
            )}

            {producto.imagen_post_url && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowRear(false)}
                  aria-pressed={!showRear}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    !showRear ? "em-btn-action" : "em-btn-outline"
                  }`}
                >
                  Vista frontal
                </button>
                <button
                  type="button"
                  onClick={() => setShowRear(true)}
                  aria-pressed={showRear}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    showRear ? "em-btn-action" : "em-btn-outline"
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
                <span className="em-muted font-mono text-xs">{producto.sku}</span>
                {producto.etapa_uso && (
                  <span className="em-accent text-xs font-semibold">
                    {producto.etapa_uso}
                  </span>
                )}
              </div>

              <h1 id={titleId} className="em-heading text-2xl sm:text-3xl">
                {producto.nombre}
              </h1>

              <div className="em-ink font-display text-2xl font-medium">
                {producto.precio_cop > 0 ? (
                  <span>
                    {producto.linea === "a_medida" && (
                      <span className="em-muted mr-1.5 font-sans text-xs font-normal">
                        Desde
                      </span>
                    )}
                    {formatCOP(producto.precio_cop)}
                  </span>
                ) : (
                  <span className="em-accent font-sans text-base font-semibold">
                    Cotización según medidas y fórmula médica
                  </span>
                )}
              </div>

              <p className="em-ink-soft text-sm leading-relaxed">
                {producto.descripcion_corta}
              </p>

              {producto.descripcion_clinica && (
                <p className="em-card-soft em-ink-soft rounded-xl p-3.5 text-xs leading-relaxed">
                  <strong className="em-ink">Indicación clínica:</strong> {producto.descripcion_clinica}
                </p>
              )}

              <dl className="grid gap-2.5 pt-1 text-xs sm:grid-cols-2">
                {producto.compresion && (
                  <div className="em-card-soft rounded-xl p-3">
                    <dt className="em-muted font-medium">Compresión</dt>
                    <dd className="em-ink mt-0.5 font-bold">{producto.compresion}</dd>
                  </div>
                )}
                <div className="em-card-soft rounded-xl p-3">
                  <dt className="em-muted flex items-center gap-1 font-medium">
                    <Clock className="h-3.5 w-3.5" /> Entrega
                  </dt>
                  <dd className="em-ink mt-0.5 font-bold">{producto.tiempo_entrega}</dd>
                </div>
                <div className="em-card-soft rounded-xl p-3 sm:col-span-2">
                  <dt className="em-muted font-medium">Tejido y confección</dt>
                  <dd className="em-ink-soft mt-0.5 font-semibold">{producto.material}</dd>
                </div>
              </dl>

              {producto.linea === "generica" && (
                <div className="pt-1">
                  <span className="em-ink mb-2 block text-xs font-bold">
                    Selecciona tu talla:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {producto.tallas_disponibles.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTalla(t)}
                        aria-pressed={selectedTalla === t}
                        className={`min-h-10 min-w-11 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                          selectedTalla === t ? "em-btn-action" : "em-btn-outline"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="em-tag space-y-1.5 rounded-xl p-3.5 text-xs">
                <p className="flex items-center gap-1.5 font-semibold">
                  <Ruler className="h-3.5 w-3.5 shrink-0" />
                  {producto.linea === "a_medida"
                    ? "No uses tu talla de ropa común: tomamos tus medidas reales en camilla, a domicilio o por videollamada."
                    : "Cambios por talla disponibles presentando la prenda sin uso y en su empaque original."}
                </p>
                <p className="flex items-center gap-1.5 opacity-90">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  Atención clínica directa en Edificio Comedal · Cons. 1501, Medellín.
                </p>
              </div>
            </div>

            <div className="em-divider flex flex-col gap-2.5 border-t pt-4 sm:flex-row">
              {producto.linea === "a_medida" ? (
                <button
                  type="button"
                  onClick={() => {
                    const current = producto;
                    dialogRef.current?.close();
                    onScheduleMeasure(current);
                  }}
                  className="em-btn-action inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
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
                  className="em-btn-action inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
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
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-emerald-600/50 bg-emerald-600/10 px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:border-emerald-400/40 dark:text-emerald-300 dark:hover:bg-emerald-600 dark:hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Asesoría / Fórmula
              </a>
            </div>

            <p className="em-muted flex items-center gap-1.5 text-[11px]">
              <CheckCircle2 className="em-accent h-3.5 w-3.5" />
              Datos protegidos bajo Ley 1581 de 2012 · Respaldo +23 años.
            </p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
