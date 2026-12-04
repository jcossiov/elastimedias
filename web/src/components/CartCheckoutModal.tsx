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
      className="m-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl open:block"
    >
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="h-5 w-5 text-teal-700" />
          <h1 id={titleId} className="text-lg font-bold text-slate-900">
            Tu Carrito — Pago Seguro Bold
          </h1>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar carrito"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[78vh] overflow-y-auto p-6">
        {checkoutDone ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-teal-700">
              <CreditCard className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Pedido {checkoutDone.codigo_pedido} listo para pagar
            </h2>
            <p className="text-sm text-slate-600">
              {checkoutDone.modo === "sandbox"
                ? "Modo Sandbox activo: haz clic en el botón para simular la pasarela Bold y verificar la confirmación."
                : "Haz clic abajo para completar tu pago de forma segura con Bold (PSE, Nequi, tarjetas)."}
            </p>
            <div className="flex flex-col gap-3 pt-2">
              <a
                href={checkoutDone.link_pago_url}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Ir a Pagar con Bold
              </a>
              <a
                href={checkoutDone.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-emerald-600 px-5 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                Enviar copia del pedido por WhatsApp
              </a>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-slate-600">Tu carrito está vacío.</p>
            <p className="mt-1 text-sm text-slate-500">
              Agrega productos de nuestra Línea Comercial por Talla para pagar en línea con Bold.
            </p>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="space-y-4">
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
              {items.map((item) => (
                <li
                  key={`${item.producto.id}-${item.talla}`}
                  className="flex items-center justify-between gap-3 p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.producto.nombre}
                    </p>
                    <p className="text-xs text-slate-600">
                      Talla: <strong>{item.talla}</strong> · Cant: {item.cantidad} ·{" "}
                      {formatCOP(item.producto.precio_cop * item.cantidad)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.producto.id, item.talla)}
                    aria-label={`Quitar ${item.producto.nombre} talla ${item.talla}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3">
              <span className="text-sm font-semibold text-slate-700">Total a pagar</span>
              <span className="text-lg font-extrabold text-slate-900">
                {formatCOP(totalCop)}
              </span>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label htmlFor="c-nombre" className="mb-1 block text-sm font-medium text-slate-800">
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
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="c-tel" className="mb-1 block text-sm font-medium text-slate-800">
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
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="mb-1 block text-sm font-medium text-slate-800">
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
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
                />
              </div>
            </div>

            <div>
              <label htmlFor="c-dir" className="mb-1 block text-sm font-medium text-slate-800">
                Dirección de entrega (o indica "Recoger en Ed. Comedal") <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="c-dir"
                name="direccion"
                rows={2}
                required
                autoComplete="street-address"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <input
                id="c-ley1581"
                name="consentimiento"
                type="checkbox"
                checked={consentimiento}
                onChange={(e) => setConsentimiento(e.target.checked)}
                aria-invalid={!consentimiento && Boolean(errorMsg)}
                className="mt-1 h-5 w-5 shrink-0 accent-teal-600"
                required
              />
              <label htmlFor="c-ley1581" className="text-xs leading-relaxed text-slate-700">
                Autorizo el tratamiento de mis datos personales por <strong>Elastimedias Ltda.</strong> para procesar mi compra y despacho (<strong>Ley 1581 de 2012</strong>).
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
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

