import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  INITIAL_BANNERS,
  INITIAL_DEMO_CLIENTES,
  INITIAL_DEMO_PEDIDOS,
  INITIAL_PRODUCTS,
} from "../data/seedCatalog";
import type {
  Banner,
  Cliente,
  EstadoPedido,
  LineaProducto,
  ModalidadMedidas,
  Pedido,
  PedidoItemResumen,
  Producto,
  SegmentoCliente,
} from "../types";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    !SUPABASE_URL.includes("TU-PROYECTO")
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!)
  : null;

// Almacenamiento local Sandbox ("El Coco" Demo) cuando aún no se conectan llaves Supabase/Bold
const LS_KEYS = {
  productos: "elasti_coco_productos_v2",
  banners: "elasti_coco_banners_v2",
  clientes: "elasti_coco_clientes_v2",
  pedidos: "elasti_coco_pedidos_v2",
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export async function fetchPublicCatalog(): Promise<{
  productos: Producto[];
  banners: Banner[];
}> {
  if (supabase) {
    const [prodRes, banRes] = await Promise.all([
      supabase
        .from("productos")
        .select("*")
        .eq("activo", true)
        .order("destacado", { ascending: false }),
      supabase
        .from("banners")
        .select("*")
        .eq("activo", true)
        .order("orden", { ascending: true }),
    ]);

    if (!prodRes.error && prodRes.data && prodRes.data.length > 0) {
      return {
        productos: prodRes.data as Producto[],
        banners: (banRes.data as Banner[]) || INITIAL_BANNERS,
      };
    }
  }

  const productos = readLocal<Producto[]>(LS_KEYS.productos, INITIAL_PRODUCTS);
  const banners = readLocal<Banner[]>(LS_KEYS.banners, INITIAL_BANNERS);
  return {
    productos: productos.filter((p) => p.activo),
    banners: banners.filter((b) => b.activo),
  };
}

export async function fetchAllAdminData(): Promise<{
  productos: Producto[];
  banners: Banner[];
  clientes: Cliente[];
  pedidos: Pedido[];
}> {
  if (supabase) {
    const [p, b, c, o] = await Promise.all([
      supabase.from("productos").select("*").order("created_at", { ascending: false }),
      supabase.from("banners").select("*").order("orden", { ascending: true }),
      supabase.from("clientes").select("*").order("created_at", { ascending: false }),
      supabase
        .from("pedidos")
        .select("*, clientes(nombre_completo, telefono, segmento), pagos(estado_pago, link_pago_url, referencia_bold)")
        .order("created_at", { ascending: false }),
    ]);

    if (!p.error) {
      const pedidosMapped: Pedido[] = (o.data || []).map((row: any) => ({
        ...row,
        cliente_nombre: row.clientes?.nombre_completo,
        cliente_telefono: row.clientes?.telefono,
        cliente_segmento: row.clientes?.segmento,
        pago_estado: row.pagos?.[0]?.estado_pago || "pendiente",
        link_pago_url: row.pagos?.[0]?.link_pago_url,
        referencia_bold: row.pagos?.[0]?.referencia_bold,
      }));
      return {
        productos: (p.data as Producto[]) || [],
        banners: (b.data as Banner[]) || [],
        clientes: (c.data as Cliente[]) || [],
        pedidos: pedidosMapped,
      };
    }
  }

  return {
    productos: readLocal<Producto[]>(LS_KEYS.productos, INITIAL_PRODUCTS),
    banners: readLocal<Banner[]>(LS_KEYS.banners, INITIAL_BANNERS),
    clientes: readLocal<Cliente[]>(LS_KEYS.clientes, INITIAL_DEMO_CLIENTES),
    pedidos: readLocal<Pedido[]>(LS_KEYS.pedidos, INITIAL_DEMO_PEDIDOS),
  };
}

export async function saveProductAdmin(producto: Producto): Promise<Producto> {
  if (supabase) {
    const { data, error } = await supabase
      .from("productos")
      .upsert(producto, { onConflict: "id" })
      .select()
      .single();
    if (error) throw error;
    return data as Producto;
  }

  const list = readLocal<Producto[]>(LS_KEYS.productos, INITIAL_PRODUCTS);
  const idx = list.findIndex((item) => item.id === producto.id);
  if (idx >= 0) {
    list[idx] = producto;
  } else {
    list.unshift(producto);
  }
  writeLocal(LS_KEYS.productos, list);
  return producto;
}

export async function saveBannerAdmin(banner: Banner): Promise<Banner> {
  if (supabase) {
    const { data, error } = await supabase
      .from("banners")
      .upsert(banner, { onConflict: "id" })
      .select()
      .single();
    if (error) throw error;
    return data as Banner;
  }

  const list = readLocal<Banner[]>(LS_KEYS.banners, INITIAL_BANNERS);
  const idx = list.findIndex((item) => item.id === banner.id);
  if (idx >= 0) {
    list[idx] = banner;
  } else {
    list.unshift(banner);
  }
  writeLocal(LS_KEYS.banners, list);
  return banner;
}

export async function updateOrderStatusAdmin(
  pedidoId: string,
  estadoPedido: EstadoPedido
): Promise<void> {
  if (supabase) {
    const { error } = await supabase
      .from("pedidos")
      .update({
        estado_pedido: estadoPedido,
        updated_at: new Date().toISOString(),
      })
      .eq("id", pedidoId);
    if (error) throw error;
    return;
  }

  const pedidos = readLocal<Pedido[]>(LS_KEYS.pedidos, INITIAL_DEMO_PEDIDOS);
  const idx = pedidos.findIndex((p) => p.id === pedidoId);
  if (idx >= 0) {
    pedidos[idx] = { ...pedidos[idx], estado_pedido: estadoPedido };
    writeLocal(LS_KEYS.pedidos, pedidos);
  }
}

export interface SolicitudInput {
  nombre: string;
  telefono: string;
  email?: string;
  documento?: string;
  direccion?: string;
  segmento: SegmentoCliente;
  consentimiento: boolean;
  linea: LineaProducto | "mixto";
  modalidad_medidas: ModalidadMedidas;
  items: PedidoItemResumen[];
  total_cop: number;
  notas?: string;
}

export async function registrarSolicitudCoco(
  input: SolicitudInput
): Promise<{ cliente_id: string; pedido_id: string; codigo_pedido: string }> {
  if (supabase) {
    const { data, error } = await supabase.rpc("registrar_solicitud_web", {
      p_nombre: input.nombre,
      p_telefono: input.telefono,
      p_email: input.email || "",
      p_documento: input.documento || "",
      p_direccion: input.direccion || "",
      p_segmento: input.segmento,
      p_consentimiento: input.consentimiento,
      p_linea: input.linea,
      p_modalidad_medidas: input.modalidad_medidas,
      p_items: input.items,
      p_total_cop: input.total_cop,
      p_notas: input.notas || "",
    });
    if (error) throw error;
    return data;
  }

  // Modo Sandbox local
  const clientes = readLocal<Cliente[]>(LS_KEYS.clientes, INITIAL_DEMO_CLIENTES);
  const pedidos = readLocal<Pedido[]>(LS_KEYS.pedidos, INITIAL_DEMO_PEDIDOS);

  const clienteId = `cli-${Date.now()}`;
  const pedidoId = `ped-${Date.now()}`;
  const codigoPedido = `ELM-2026-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  const nuevoCliente: Cliente = {
    id: clienteId,
    documento: input.documento || undefined,
    nombre_completo: input.nombre,
    telefono: input.telefono,
    email: input.email || undefined,
    direccion: input.direccion || undefined,
    ciudad: "Medellín",
    segmento: input.segmento,
    consentimiento_ley_1581: input.consentimiento,
    consentimiento_fecha: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };

  const nuevoPedido: Pedido = {
    id: pedidoId,
    codigo_pedido: codigoPedido,
    cliente_id: clienteId,
    cliente_nombre: input.nombre,
    cliente_telefono: input.telefono,
    cliente_segmento: input.segmento,
    linea: input.linea,
    modalidad_medidas: input.modalidad_medidas,
    items: input.items,
    total_cop: input.total_cop,
    estado_pedido:
      input.linea === "a_medida" ? "cita_agendada" : "pendiente_contacto",
    notas_cliente: input.notas,
    pago_estado: "pendiente",
    created_at: new Date().toISOString(),
  };

  clientes.unshift(nuevoCliente);
  pedidos.unshift(nuevoPedido);
  writeLocal(LS_KEYS.clientes, clientes);
  writeLocal(LS_KEYS.pedidos, pedidos);

  return {
    cliente_id: clienteId,
    pedido_id: pedidoId,
    codigo_pedido: codigoPedido,
  };
}

export async function crearLinkPagoBold(params: {
  pedido_id: string;
  codigo_pedido: string;
  monto_cop: number;
  descripcion: string;
}): Promise<{ link_pago_url: string; referencia_bold: string; modo: string }> {
  if (supabase) {
    const { data, error } = await supabase.functions.invoke("bold-create-link", {
      body: {
        ...params,
        redirect_url: window.location.origin + "/?pago=confirmado",
      },
    });
    if (!error && data?.link_pago_url) {
      return data;
    }
  }

  // Fallback Sandbox local para pruebas inmediatas sin llaves Bold
  const referencia = `${params.codigo_pedido}-${Date.now()}`;
  const sandboxUrl = `${window.location.origin}/?bold_sandbox=1&ref=${encodeURIComponent(referencia)}&amount=${params.monto_cop}`;

  const pedidos = readLocal<Pedido[]>(LS_KEYS.pedidos, INITIAL_DEMO_PEDIDOS);
  const idx = pedidos.findIndex((p) => p.id === params.pedido_id);
  if (idx >= 0) {
    pedidos[idx].link_pago_url = sandboxUrl;
    pedidos[idx].referencia_bold = referencia;
    writeLocal(LS_KEYS.pedidos, pedidos);
  }

  return {
    link_pago_url: sandboxUrl,
    referencia_bold: referencia,
    modo: "sandbox",
  };
}

export async function simularPagoAprobadoSandbox(referenciaBold: string): Promise<void> {
  const pedidos = readLocal<Pedido[]>(LS_KEYS.pedidos, INITIAL_DEMO_PEDIDOS);
  const idx = pedidos.findIndex((p) => p.referencia_bold === referenciaBold);
  if (idx >= 0) {
    pedidos[idx].pago_estado = "aprobado";
    pedidos[idx].estado_pedido = "pagado";
    writeLocal(LS_KEYS.pedidos, pedidos);
  }
}

export function formatCOP(valor: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(valor);
}

export function buildWhatsAppUrl(mensaje: string): string {
  const rawPhone =
    (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || "573043880108";
  const phone = rawPhone.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(mensaje)}`;
}

