export type LineaProducto = "a_medida" | "generica";
export type CategoriaProducto =
  | "medias_compresion"
  | "fajas"
  | "ortesis"
  | "descanso_comercial";

export type SegmentoCliente =
  | "particular"
  | "fomag_magisterio"
  | "udea"
  | "compensar"
  | "b2b_eps"
  | "otro";

export type ModalidadMedidas =
  | "consultorio_comedal"
  | "domicilio"
  | "videollamada"
  | "no_aplica";

export type EstadoPedido =
  | "pendiente_contacto"
  | "cita_agendada"
  | "pagado"
  | "en_confeccion"
  | "listo_entrega"
  | "entregado"
  | "cancelado";

export type EstadoPago = "pendiente" | "aprobado" | "rechazado" | "expirado";

export interface Producto {
  id: string;
  sku: string;
  nombre: string;
  slug: string;
  linea: LineaProducto;
  categoria: CategoriaProducto;
  compresion?: string;
  codigo_anatomico?: string;
  etapa_uso?: string;
  material: string;
  descripcion_corta: string;
  descripcion_clinica?: string;
  precio_cop: number;
  tallas_disponibles: string[];
  imagen_url?: string;
  imagen_post_url?: string;
  tiempo_entrega: string;
  destacado: boolean;
  activo: boolean;
}

export interface Banner {
  id: string;
  titulo: string;
  subtitulo?: string;
  cta_texto: string;
  cta_href: string;
  imagen_url?: string;
  activo: boolean;
  orden: number;
}

export interface CartItem {
  producto: Producto;
  talla: string;
  cantidad: number;
}

export interface Cliente {
  id: string;
  documento?: string;
  nombre_completo: string;
  telefono: string;
  email?: string;
  direccion?: string;
  ciudad?: string;
  segmento: SegmentoCliente;
  consentimiento_ley_1581: boolean;
  consentimiento_fecha?: string;
  created_at: string;
}

export interface PedidoItemResumen {
  producto_id: string;
  sku: string;
  nombre: string;
  talla: string;
  cantidad: number;
  precio_cop: number;
}

export interface Pedido {
  id: string;
  codigo_pedido: string;
  cliente_id: string;
  cliente_nombre?: string;
  cliente_telefono?: string;
  cliente_segmento?: SegmentoCliente;
  linea: LineaProducto | "mixto";
  modalidad_medidas: ModalidadMedidas;
  fecha_cita_preferida?: string;
  items: PedidoItemResumen[];
  total_cop: number;
  estado_pedido: EstadoPedido;
  notas_cliente?: string;
  pago_estado?: EstadoPago;
  link_pago_url?: string;
  referencia_bold?: string;
  created_at: string;
}
