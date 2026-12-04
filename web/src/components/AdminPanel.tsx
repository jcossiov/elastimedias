import { useEffect, useId, useState } from "react";
import {
  ArrowLeft,
  Check,
  Database,
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  PackagePlus,
  Pencil,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  buildWhatsAppUrl,
  crearLinkPagoBold,
  fetchAllAdminData,
  formatCOP,
  isSupabaseConfigured,
  saveBannerAdmin,
  saveProductAdmin,
  supabase,
  updateOrderStatusAdmin,
} from "../lib/cocoClient";
import type {
  Banner,
  CategoriaProducto,
  Cliente,
  EstadoPedido,
  Pedido,
  Producto,
} from "../types";

interface AdminPanelProps {
  onBackToStore: () => void;
  onCatalogUpdated: () => void;
}

type AdminTab = "pedidos" | "catalogo" | "clientes" | "banners";

const ESTADOS_PEDIDO: { value: EstadoPedido; label: string }[] = [
  { value: "pendiente_contacto", label: "Pendiente contacto" },
  { value: "cita_agendada", label: "Cita agendada" },
  { value: "pagado", label: "Pagado" },
  { value: "en_confeccion", label: "En confección" },
  { value: "listo_entrega", label: "Listo para entrega" },
  { value: "entregado", label: "Entregado" },
  { value: "cancelado", label: "Cancelado" },
];

function compressImageToDataUrl(file: File, maxWidth = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("No se pudo procesar la imagen."));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", 0.82));
      };
      img.onerror = () => reject(new Error("Archivo de imagen inválido."));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
    reader.readAsDataURL(file);
  });
}

export function AdminPanel({ onBackToStore, onCatalogUpdated }: AdminPanelProps) {
  const [authenticated, setAuthenticated] = useState(!isSupabaseConfigured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<AdminTab>("pedidos");
  const [productos, setProductos] = useState<Producto[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const pedidosHeadingId = useId();
  const clientesHeadingId = useId();

  async function loadData() {
    setLoading(true);
    try {
      const data = await fetchAllAdminData();
      setProductos(data.productos);
      setBanners(data.banners);
      setClientes(data.clientes);
      setPedidos(data.pedidos);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authenticated) {
      loadData();
    }
  }, [authenticated]);

  function flashStatus(msg: string) {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(""), 3500);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    if (!supabase) {
      setAuthenticated(true);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError("Credenciales inválidas en Supabase Auth.");
      return;
    }
    setAuthenticated(true);
  }

  async function handleGenerateBoldLink(pedido: Pedido) {
    const res = await crearLinkPagoBold({
      pedido_id: pedido.id,
      codigo_pedido: pedido.codigo_pedido,
      monto_cop: pedido.total_cop,
      descripcion: `Pedido ${pedido.codigo_pedido} Elastimedias`,
    });
    await loadData();
    navigator.clipboard?.writeText(res.link_pago_url);
    setCopiedId(pedido.id);
    flashStatus(`Link Bold generado y copiado para ${pedido.codigo_pedido}.`);
    setTimeout(() => setCopiedId(null), 2500);
  }

  async function handleStatusChange(pedidoId: string, estado: EstadoPedido) {
    await updateOrderStatusAdmin(pedidoId, estado);
    await loadData();
    flashStatus("Estado del pedido actualizado en Base El Coco.");
  }

  async function handleSaveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingProduct) return;
    const slug =
      editingProduct.slug.trim() ||
      editingProduct.nombre
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    await saveProductAdmin({ ...editingProduct, slug });
    setEditingProduct(null);
    await loadData();
    onCatalogUpdated();
    flashStatus("Producto guardado correctamente en el catálogo.");
  }

  async function handleProductImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    const dataUrl = await compressImageToDataUrl(file, 900);
    setEditingProduct({ ...editingProduct, imagen_url: dataUrl });
  }

  async function handleToggleProductActive(prod: Producto) {
    await saveProductAdmin({ ...prod, activo: !prod.activo });
    await loadData();
    onCatalogUpdated();
    flashStatus(`Producto ${prod.activo ? "pausado" : "activado"}.`);
  }

  async function handleSaveBanner(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingBanner) return;
    await saveBannerAdmin(editingBanner);
    setEditingBanner(null);
    await loadData();
    onCatalogUpdated();
    flashStatus("Banner actualizado correctamente.");
  }

  async function handleBannerImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editingBanner) return;
    const dataUrl = await compressImageToDataUrl(file, 1280);
    setEditingBanner({ ...editingBanner, imagen_url: dataUrl });
  }

  async function handleToggleBanner(ban: Banner) {
    await saveBannerAdmin({ ...ban, activo: !ban.activo });
    await loadData();
    onCatalogUpdated();
    flashStatus(`Banner ${ban.activo ? "ocultado" : "publicado"}.`);
  }

  if (!authenticated) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-2 text-teal-700">
            <ShieldCheck className="h-6 w-6" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Núcleo &ldquo;El Coco&rdquo;
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Panel Administrativo Elastimedias
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ingresa con tu cuenta de Gerencia / Recepción.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {authError && (
              <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {authError}
              </div>
            )}
            <div>
              <label htmlFor="admin-email" className="mb-1 block text-sm font-medium">
                Correo
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>
            <div>
              <label htmlFor="admin-pass" className="mb-1 block text-sm font-medium">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="admin-pass"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="min-h-12 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Iniciar Sesión
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToStore}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" /> Volver a la tienda
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Elastimedias Admin &middot; Base &ldquo;El Coco&rdquo;
              </h1>
              <p className="text-xs text-slate-500">
                {isSupabaseConfigured
                  ? "Conectado a Supabase PostgreSQL (Producción)"
                  : "Modo Sandbox Local (sin llaves Supabase/Bold aún)"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Ver Sitio Público
          </button>
        </div>

        <nav aria-label="Secciones del panel" className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6">
          {(
            [
              { id: "pedidos", label: `Pedidos & Pagos Bold (${pedidos.length})` },
              { id: "catalogo", label: `Catálogo Dual (${productos.length})` },
              { id: "clientes", label: `Clientes Ley 1581 (${clientes.length})` },
              { id: "banners", label: `Banners (${banners.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
                tab === item.id
                  ? "bg-teal-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div role="status" aria-live="polite" className="mb-4 min-h-5 text-sm font-medium text-teal-800">
          {statusMessage || (loading ? "Actualizando datos de El Coco..." : "")}
        </div>

        {tab === "pedidos" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 id={pedidosHeadingId} className="text-base font-bold text-slate-900">
                Pedidos, Citas de Medidas y Generador de Links Bold
              </h2>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby={pedidosHeadingId}
              className="table-wrapper rounded-2xl border border-slate-200 bg-white"
            >
              <table className="w-full text-left text-sm">
                <caption className="visually-hidden">Lista de pedidos y pagos Bold</caption>
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3">Código</th>
                    <th scope="col" className="px-4 py-3">Paciente / Cliente</th>
                    <th scope="col" className="px-4 py-3">Línea / Modalidad</th>
                    <th scope="col" className="px-4 py-3">Estado Operativo</th>
                    <th scope="col" className="px-4 py-3">Total</th>
                    <th scope="col" className="px-4 py-3">Pago Bold</th>
                    <th scope="col" className="px-4 py-3">Acciones WhatsApp / Bold</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {pedidos.map((ped) => (
                    <tr key={ped.id} className="hover:bg-slate-50">
                      <th scope="row" className="px-4 py-3 font-mono text-xs font-bold text-slate-900">
                        {ped.codigo_pedido}
                      </th>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {ped.cliente_nombre || "Paciente"}
                        </p>
                        <p className="text-xs text-slate-500">{ped.cliente_telefono}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {ped.linea === "a_medida" ? "A Medida" : "Genérica"}
                        </span>
                        {ped.modalidad_medidas !== "no_aplica" && (
                          <p className="mt-1 text-xs text-slate-500">{ped.modalidad_medidas}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <label htmlFor={`estado-${ped.id}`} className="visually-hidden">
                          Estado operativo del pedido {ped.codigo_pedido}
                        </label>
                        <select
                          id={`estado-${ped.id}`}
                          value={ped.estado_pedido}
                          onChange={(e) =>
                            handleStatusChange(ped.id, e.target.value as EstadoPedido)
                          }
                          className="min-h-9 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
                        >
                          {ESTADOS_PEDIDO.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {formatCOP(ped.total_cop)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            ped.pago_estado === "aprobado"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {ped.pago_estado || "pendiente"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleGenerateBoldLink(ped)}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            {copiedId === ped.id ? (
                              <>
                                <Check className="h-3.5 w-3.5" /> Link copiado
                              </>
                            ) : (
                              <>
                                <Link2 className="h-3.5 w-3.5" /> Link Bold
                              </>
                            )}
                          </button>
                          {ped.link_pago_url && (
                            <a
                              href={buildWhatsAppUrl(
                                `Hola ${ped.cliente_nombre || ""}, este es tu link seguro de pago Bold para el pedido ${ped.codigo_pedido} (${formatCOP(ped.total_cop)}): ${ped.link_pago_url}`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center rounded-lg border border-emerald-600 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                            >
                              Enviar WA
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "catalogo" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900">
                Catálogo Autogestionable
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingProduct({
                    id: crypto.randomUUID(),
                    sku: `ELM-NEW-${Math.floor(Math.random() * 900 + 100)}`,
                    nombre: "",
                    slug: "",
                    linea: "a_medida",
                    categoria: "medias_compresion",
                    compresion: "Media (20-30 mmHg)",
                    material: "Lycra Powernet (Poliamida y Elastano)",
                    descripcion_corta: "",
                    precio_cop: 150000,
                    tallas_disponibles: ["A Medida"],
                    imagen_url: "",
                    tiempo_entrega: "5 a 8 días hábiles",
                    destacado: false,
                    activo: true,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
              >
                <PackagePlus className="h-4 w-4" />
                Nuevo Producto
              </button>
            </div>

            {editingProduct && (
              <form
                onSubmit={handleSaveProduct}
                className="space-y-4 rounded-2xl border border-teal-200 bg-white p-6 shadow-sm"
              >
                <h3 className="font-bold text-slate-900">
                  {productos.some((p) => p.id === editingProduct.id)
                    ? "Editar Producto"
                    : "Crear Producto"}
                </h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="p-nombre" className="mb-1 block text-xs font-semibold">
                      Nombre *
                    </label>
                    <input
                      id="p-nombre"
                      name="nombre"
                      required
                      value={editingProduct.nombre}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, nombre: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label htmlFor="p-sku" className="mb-1 block text-xs font-semibold">
                      SKU *
                    </label>
                    <input
                      id="p-sku"
                      name="sku"
                      required
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      value={editingProduct.sku}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, sku: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="p-precio" className="mb-1 block text-xs font-semibold">
                      Precio (COP) *
                    </label>
                    <input
                      id="p-precio"
                      name="precio_cop"
                      type="number"
                      min={0}
                      required
                      value={editingProduct.precio_cop}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          precio_cop: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="p-linea" className="mb-1 block text-xs font-semibold">
                      Línea *
                    </label>
                    <select
                      id="p-linea"
                      name="linea"
                      value={editingProduct.linea}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          linea: e.target.value as Producto["linea"],
                          tallas_disponibles:
                            e.target.value === "a_medida"
                              ? ["A Medida"]
                              : ["S", "M", "L", "XL"],
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="a_medida">Personalizada a Medida</option>
                      <option value="generica">Comercial por Talla</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="p-categoria" className="mb-1 block text-xs font-semibold">
                      Categoría *
                    </label>
                    <select
                      id="p-categoria"
                      name="categoria"
                      value={editingProduct.categoria}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          categoria: e.target.value as CategoriaProducto,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="medias_compresion">Medias de compresión</option>
                      <option value="fajas">Fajas postquirúrgicas</option>
                      <option value="ortesis">Órtesis y cicatrización</option>
                      <option value="descanso_comercial">Descanso comercial</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="p-entrega" className="mb-1 block text-xs font-semibold">
                      Tiempo de entrega *
                    </label>
                    <input
                      id="p-entrega"
                      name="tiempo_entrega"
                      required
                      value={editingProduct.tiempo_entrega}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          tiempo_entrega: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="p-compresion" className="mb-1 block text-xs font-semibold">
                      Compresión (mmHg)
                    </label>
                    <input
                      id="p-compresion"
                      name="compresion"
                      value={editingProduct.compresion || ""}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, compresion: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label htmlFor="p-material" className="mb-1 block text-xs font-semibold">
                      Material *
                    </label>
                    <input
                      id="p-material"
                      name="material"
                      required
                      value={editingProduct.material}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, material: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="p-desc" className="mb-1 block text-xs font-semibold">
                    Descripción corta *
                  </label>
                  <input
                    id="p-desc"
                    name="descripcion_corta"
                    required
                    value={editingProduct.descripcion_corta}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        descripcion_corta: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="p-img-url" className="mb-1 block text-xs font-semibold">
                      URL de imagen (o sube un archivo al lado)
                    </label>
                    <input
                      id="p-img-url"
                      name="imagen_url"
                      type="url"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={editingProduct.imagen_url || ""}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, imagen_url: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label htmlFor="p-img-file" className="mb-1 block text-xs font-semibold">
                      Subir foto desde dispositivo (optimizada a WebP)
                    </label>
                    <label
                      htmlFor="p-img-file"
                      className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <ImagePlus className="h-4 w-4 text-teal-700" />
                      <span>Seleccionar fotografía</span>
                      <input
                        id="p-img-file"
                        type="file"
                        accept="image/*"
                        onChange={handleProductImageUpload}
                        className="visually-hidden"
                      />
                    </label>
                  </div>
                </div>

                {editingProduct.imagen_url && (
                  <div className="flex items-center gap-3">
                    <img
                      src={editingProduct.imagen_url}
                      alt={editingProduct.nombre || "Vista previa"}
                      width={96}
                      height={72}
                      className="h-18 w-24 rounded-lg border border-slate-200 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setEditingProduct({ ...editingProduct, imagen_url: "" })}
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Quitar imagen
                    </button>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                  >
                    Guardar Cambios
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="rounded-xl border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {productos.map((prod) => (
                <div
                  key={prod.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    {prod.imagen_url && (
                      <img
                        src={prod.imagen_url}
                        alt={prod.nombre}
                        width={320}
                        height={240}
                        loading="lazy"
                        className="mb-3 aspect-[4/3] w-full rounded-xl object-cover"
                      />
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-500">{prod.sku}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          prod.activo
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {prod.activo ? "Activo" : "Pausado"}
                      </span>
                    </div>
                    <h3 className="mt-2 font-bold text-slate-900">{prod.nombre}</h3>
                    <p className="mt-1 text-sm font-semibold text-teal-700">
                      {formatCOP(prod.precio_cop)}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">{prod.descripcion_corta}</p>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(prod)}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleProductActive(prod)}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {prod.activo ? "Pausar" : "Activar"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "clientes" && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-teal-700" />
              <h2 id={clientesHeadingId} className="text-base font-bold text-slate-900">
                Base de Clientes & Consentimiento Ley 1581 de 2012
              </h2>
            </div>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby={clientesHeadingId}
              className="table-wrapper rounded-2xl border border-slate-200 bg-white"
            >
              <table className="w-full text-left text-sm">
                <caption className="visually-hidden">Clientes registrados</caption>
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3">Nombre</th>
                    <th scope="col" className="px-4 py-3">Teléfono</th>
                    <th scope="col" className="px-4 py-3">Segmento</th>
                    <th scope="col" className="px-4 py-3">Ley 1581</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {clientes.map((c) => (
                    <tr key={c.id}>
                      <th scope="row" className="px-4 py-3 font-semibold text-slate-900">
                        {c.nombre_completo}
                      </th>
                      <td className="px-4 py-3 text-slate-700">{c.telefono}</td>
                      <td className="px-4 py-3 text-xs uppercase text-slate-600">
                        {c.segmento.replace("_", " ")}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          {c.consentimiento_ley_1581 ? "Autorizado" : "Pendiente"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "banners" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900">
                Banners de Lanzamiento en Portada
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingBanner({
                    id: crypto.randomUUID(),
                    titulo: "",
                    subtitulo: "",
                    cta_texto: "Ver catálogo",
                    cta_href: "#catalogo-medida",
                    imagen_url: "",
                    activo: true,
                    orden: banners.length + 1,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
              >
                <Plus className="h-4 w-4" />
                Nuevo Banner
              </button>
            </div>

            {editingBanner && (
              <form
                onSubmit={handleSaveBanner}
                className="space-y-4 rounded-2xl border border-teal-200 bg-white p-6 shadow-sm"
              >
                <h3 className="font-bold text-slate-900">
                  {banners.some((b) => b.id === editingBanner.id)
                    ? "Editar Banner"
                    : "Crear Banner"}
                </h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="b-titulo" className="mb-1 block text-xs font-semibold">
                      Título principal *
                    </label>
                    <input
                      id="b-titulo"
                      name="titulo"
                      required
                      value={editingBanner.titulo}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, titulo: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label htmlFor="b-orden" className="mb-1 block text-xs font-semibold">
                      Orden *
                    </label>
                    <input
                      id="b-orden"
                      name="orden"
                      type="number"
                      min={1}
                      required
                      value={editingBanner.orden}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, orden: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="b-sub" className="mb-1 block text-xs font-semibold">
                    Subtítulo
                  </label>
                  <input
                    id="b-sub"
                    name="subtitulo"
                    value={editingBanner.subtitulo || ""}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, subtitulo: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="b-img" className="mb-1 block text-xs font-semibold">
                      URL imagen portada (opcional)
                    </label>
                    <input
                      id="b-img"
                      name="imagen_url"
                      type="url"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={editingBanner.imagen_url || ""}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, imagen_url: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label htmlFor="b-img-file" className="mb-1 block text-xs font-semibold">
                      Subir imagen de campaña
                    </label>
                    <label
                      htmlFor="b-img-file"
                      className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <ImagePlus className="h-4 w-4 text-teal-700" />
                      <span>Seleccionar imagen</span>
                      <input
                        id="b-img-file"
                        type="file"
                        accept="image/*"
                        onChange={handleBannerImageUpload}
                        className="visually-hidden"
                      />
                    </label>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                  >
                    Guardar Banner
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBanner(null)}
                    className="rounded-xl border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {banners.map((ban) => (
                <div
                  key={ban.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    {ban.imagen_url && (
                      <img
                        src={ban.imagen_url}
                        alt={ban.titulo}
                        width={480}
                        height={270}
                        loading="lazy"
                        className="mb-3 aspect-video w-full rounded-xl object-cover"
                      />
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">Orden #{ban.orden}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleBanner(ban)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          ban.activo
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {ban.activo ? "Visible" : "Oculto"}
                      </button>
                    </div>
                    <h3 className="mt-2 font-bold text-slate-900">{ban.titulo}</h3>
                    <p className="mt-1 text-sm text-slate-600">{ban.subtitulo}</p>
                  </div>
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingBanner(ban)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Editar Banner
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
