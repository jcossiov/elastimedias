import { useEffect, useId, useRef, useState } from "react";
import { CreditCard, ShoppingBag, Trash2, X } from "lucide-react";
import {
  buildWhatsAppUrl,
  crearLinkPagoBold,
  formatCOP,
  registrarSolicitudCoco,
} from "../lib/cocoClient";
import type { CartItem } from "../types";

interface CartCheckoutModalProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onRemoveItem: (productoId: string, talla: string) => void;
  onClearCart: () => void;
}

export function CartCheckoutModal({
  open,
  items,
  onClose,
  onRemoveItem,
  onClearCart,
}: CartCheckoutModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [direccion, setDireccion] = useState("");
  const [consentimiento, setConsentimiento] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [checkoutDone, setCheckoutDone] = useState<{
    codigo_pedido: string;
    link_pago_url: string;
    modo: string;
    whatsappUrl: string;
  } | null>(null);

  const totalCop = items.reduce(
    (sum, item) => sum + item.producto.precio_cop * item.cantidad,
    0
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setErrorMsg("");
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.returnValue = "";
      setCheckoutDone(null);
      onClose();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  async function handleCheckout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");

    if (items.length === 0) return;
    if (!consentimiento) {
      setErrorMsg("Debes aceptar la autorización de datos (Ley 1581 de 2012).");
      return;
    }

    setSubmitting(true);
    try {
      const resumenItems = items.map((i) => ({
        producto_id: i.producto.id,
        sku: i.producto.sku,
        nombre: i.producto.nombre,
        talla: i.talla,
        cantidad: i.cantidad,
        precio_cop: i.producto.precio_cop,
      }));

      const reg = await registrarSolicitudCoco({
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        email: email.trim() || undefined,
        direccion: direccion.trim() || undefined,
        segmento: "particular",
        consentimiento,
        linea: "generica",
        modalidad_medidas: "no_aplica",
        items: resumenItems,
        total_cop: totalCop,
      });

      const bold = await crearLinkPagoBold({
        pedido_id: reg.pedido_id,
        codigo_pedido: reg.codigo_pedido,
        monto_cop: totalCop,
        descripcion: `Compra Elastimedias ${reg.codigo_pedido}`,
      });

      const waMsg = `Hola Elastimedias, generé el pedido *${reg.codigo_pedido}* por ${formatCOP(totalCop)} en elastimedias.com. Mi link de pago Bold es: ${bold.link_pago_url}`;

      setCheckoutDone({
        codigo_pedido: reg.codigo_pedido,
        link_pago_url: bold.link_pago_url,
        modo: bold.modo,
        whatsappUrl: buildWhatsAppUrl(waMsg),
      });
      onClearCart();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error al generar el pago Bold."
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
      <div className="em-card-soft em-divider flex items-center justify-between border-x-0 border-t-0 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="em-accent h-5 w-5" />
          <h1 id={titleId} className="em-heading text-xl">
            Tu Carrito — Pago Seguro Bold
          </h1>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar carrito"
          className="em-muted rounded-full p-2 transition hover:bg-[var(--em-tag-bg)] hover:text-[var(--em-ink)]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[78vh] overflow-y-auto p-6">
        {checkoutDone ? (
          <div className="space-y-4 text-center">
            <div className="em-tag mx-auto flex h-12 w-12 items-center justify-center rounded-full">
              <CreditCard className="h-6 w-6" />
            </div>
            <h2 className="em-heading text-2xl">
              Pedido {checkoutDone.codigo_pedido} listo para pagar
            </h2>
            <p className="em-muted text-sm leading-relaxed">
              {checkoutDone.modo === "sandbox"
                ? "Modo Sandbox activo: haz clic en el botón para simular la pasarela Bold y verificar la confirmación."
                : "Haz clic abajo para completar tu pago de forma segura con Bold (PSE, Nequi, tarjetas)."}
            </p>
            <div className="flex flex-col gap-3 pt-2">
              <a
                href={checkoutDone.link_pago_url}
                className="em-btn-action inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              >
                Ir a Pagar con Bold
              </a>
              <a
                href={checkoutDone.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-emerald-600/50 px-5 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:border-emerald-400/40 dark:text-emerald-300"
              >
                Enviar copia del pedido por WhatsApp
              </a>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="py-10 text-center">
            <p className="em-ink font-medium">Tu carrito está vacío.</p>
            <p className="em-muted mt-1 text-sm">
              Agrega productos de nuestra Línea Comercial por Talla para pagar en línea con Bold.
            </p>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="space-y-4">
            <ul className="em-card-soft divide-y divide-[var(--em-border)] rounded-xl">
              {items.map((item) => (
                <li
                  key={`${item.producto.id}-${item.talla}`}
                  className="flex items-center justify-between gap-3 p-3.5"
                >
                  <div>
                    <p className="em-ink text-sm font-semibold">
                      {item.producto.nombre}
                    </p>
                    <p className="em-muted text-xs">
                      Talla: <strong className="em-ink">{item.talla}</strong> · Cant: {item.cantidad} ·{" "}
                      {formatCOP(item.producto.precio_cop * item.cantidad)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.producto.id, item.talla)}
                    aria-label={`Quitar ${item.producto.nombre} talla ${item.talla}`}
                    className="em-muted rounded-lg p-2 transition hover:bg-red-500/15 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="em-tag flex items-center justify-between rounded-xl px-4 py-3">
              <span className="text-sm font-semibold">Total a pagar</span>
              <span className="font-display text-xl font-medium">
                {formatCOP(totalCop)}
              </span>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label htmlFor="c-nombre" className="em-ink mb-1 block text-sm font-medium">
                Nombre completo <span aria-hidden="true">*</span>
              </label>
              <input
                id="c-nombre"
                name="nombre"
                type="text"
                required
                autoComplete="name"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="em-input w-full rounded-xl px-3.5 py-2.5"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="c-tel" className="em-ink mb-1 block text-sm font-medium">
                  Teléfono / WhatsApp <span aria-hidden="true">*</span>
                </label>
                <input
                  id="c-tel"
                  name="telefono"
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  className="em-input w-full rounded-xl px-3.5 py-2.5"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="em-ink mb-1 block text-sm font-medium">
                  Correo para recibo
                </label>
                <input
                  id="c-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="em-input w-full rounded-xl px-3.5 py-2.5"
                />
              </div>
            </div>

            <div>
              <label htmlFor="c-dir" className="em-ink mb-1 block text-sm font-medium">
                Dirección de entrega (o indica &ldquo;Recoger en Ed. Comedal&rdquo;) <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="c-dir"
                name="direccion"
                rows={2}
                required
                autoComplete="street-address"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                className="em-input w-full rounded-xl px-3.5 py-2.5"
              />
            </div>

            <div className="em-card-soft flex items-start gap-3 rounded-xl p-3">
              <input
                id="c-ley1581"
                name="consentimiento"
                type="checkbox"
                checked={consentimiento}
                onChange={(e) => setConsentimiento(e.target.checked)}
                aria-invalid={!consentimiento && Boolean(errorMsg)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#1f5f73] dark:accent-[#a9cdd9]"
                required
              />
              <label htmlFor="c-ley1581" className="em-muted text-xs leading-relaxed">
                Autorizo el tratamiento de mis datos personales por <strong className="em-ink">Elastimedias Ltda.</strong> para procesar mi compra y despacho (<strong className="em-ink">Ley 1581 de 2012</strong>).
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="em-btn-action flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
            >
              <CreditCard className="h-4 w-4" />
              {submitting
                ? "Generando link Bold..."
                : `Pagar ${formatCOP(totalCop)} con Bold`}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
