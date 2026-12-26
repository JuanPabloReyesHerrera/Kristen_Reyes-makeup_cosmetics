// Tipos de dominio — no dependen de Drizzle, Supabase, ni ningún ORM.
// Si mañana cambia la DB, estos tipos no cambian.

// ── Catálogo ──────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  cover: string | null;
  parentId: string | null; // null = categoría principal; si no, subcategoría de parentId
  isActive: boolean; // las categorías no se borran: se desactivan
  createdAt: string; // ISO 8601
}

export interface Product {
  id: string;
  categoryId: string;
  marca: string;
  name: string;
  slug: string;
  description: string; // texto corto (tarjetas y encabezado del producto)
  details: string; // descripción detallada (página del producto); "" = sin texto
  price: number; // convertido desde numeric string en el mapper
  compareAtPrice: number | null; // precio anterior; si es mayor que price, el producto está en oferta
  cover: string;
  images: string[];
  count: number;
  isActive: boolean;
  saleCount: number;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface ProductCharacteristic {
  label: string;
  value: string;
}

export type ProductFull = Product & {
  category: Category | null;
  characteristics: ProductCharacteristic[];
};

/**
 * Producto tal como lo ve el panel: con el costo de adquisición. Solo sale de acciones con
 * requireAdmin(); la tienda pública usa ProductFull, que no lo tiene.
 */
export type AdminProduct = ProductFull & {
  costPrice: number | null; // lo que le costó a Kristen; null = sin dato
};

// ── Órdenes ───────────────────────────────────────────────────

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  createdAt: string; // ISO 8601
}

/** Línea de un pedido: nombre y precio guardados al momento del pedido. */
export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number; // convertido desde numeric string
}

/** Pedido sin cuenta: la clienta deja nombre, teléfono y datos de entrega en Bolivia. */
export interface Order {
  id: string;
  number: number; // #1001, #1002… (lo que ve la clienta y busca Kristen)
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  shippingDepartment: string; // departamento de Bolivia; "" en pedidos anteriores a este campo
  shippingCity: string; // "" en pedidos anteriores a este campo
  shippingNeighborhood: string; // barrio o zona (opcional); "" = sin dato
  shippingAddress: string; // calle, número y referencia
  notes: string | null;
  total: number; // convertido desde numeric string
  items: OrderItem[];
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

// ── Datos de la tienda (los edita Kristen en el panel) ───────

/** Monedas que la tienda puede mostrar (ver src/shared/lib/money.ts). */
export type CurrencyCode = "BOB" | "USD" | "COP" | "PEN" | "ARS" | "CLP" | "MXN" | "EUR";

export type SocialPlatform = "instagram" | "facebook" | "tiktok" | "youtube" | "x";

/** Cuenta de una red social. Puede haber varias de la misma red (ver src/shared/lib/social.ts). */
export interface SocialLink {
  platform: SocialPlatform;
  url: string; // enlace al perfil
  isPrimary: boolean; // la principal para contacto; solo una en toda la lista
}

export interface StoreSettings {
  orderWhatsapp: string; // solo dígitos, con indicativo (ej. 59171234567); "" = sin configurar
  currency: CurrencyCode; // moneda en la que se muestran los precios
  heroImages: string[]; // fotos del fondo de la portada, en el orden en que se muestran
  aboutText: string; // «Sobre mí» (página /nosotros); párrafos separados por línea en blanco
  aboutImage: string; // foto de «Sobre mí»; "" = sin foto
  storeName: string; // nombre de la empresa; "" = el de site.config
  logoLight: string; // logo para el modo claro; "" = el menú escribe el nombre
  logoDark: string; // logo para el modo oscuro; "" = el claro
  favicon: string; // ícono de la pestaña; "" = sin ícono
  heroEyebrow: string; // etiqueta sobre el título de la portada; "" = sin etiqueta
  heroTitle: string; // título de la portada; "" = nombre de la tienda
  heroSubtitle: string; // segunda línea del título; "" = sin ella
  heroText: string; // párrafo de la portada; "" = sin párrafo
  appointmentWhatsapp: string; // número para citas de maquillaje (solo dígitos, con indicativo); "" = sin formulario de cita
  socialLinks: SocialLink[]; // redes sociales; [] = no se muestra ninguna
}

/** Datos legales y textos de las políticas (los edita Kristen en /admin/policies). */
export interface StorePolicies {
  ownerName: string; // nombre de la persona o empresa responsable
  taxId: string; // NIT; "" = no se muestra
  address: string; // domicilio del responsable (lo exige el D.S. 1793)
  paymentText: string; // formas de pago y datos (QR, transferencia)
  paymentQr: string; // imagen del QR de pago; "" = sin QR
  shippingText: string; // envíos: costo, plazos, zonas
  privacyText: string; // "" = /privacidad sin publicar
  termsText: string; // "" = /terminos sin publicar
  returnsText: string; // "" = /devoluciones sin publicar
}

/** Marca ya resuelta (las imágenes pueden ser "" si Kristen no las subió). */
export interface StoreBrand {
  name: string;
  logoLight: string;
  logoDark: string;
  favicon: string;
}

// ── Carrito (client-side, sin DB) ─────────────────────────────

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

// ── Input types ───────────────────────────────────────────────

/** Lo que envía la tienda al crear un pedido. Precios y nombres los pone el servidor. */
export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  shippingDepartment: string;
  shippingCity: string;
  shippingNeighborhood?: string;
  shippingAddress: string;
  notes?: string;
  items: { productId: string; quantity: number }[];
  /** Aceptó la política de privacidad y los términos (casilla obligatoria). */
  acceptsPolicies: boolean;
}

export interface UpsertCustomerInput {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
}
