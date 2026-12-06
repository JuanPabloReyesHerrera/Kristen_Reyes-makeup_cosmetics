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
  description: string;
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

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: number; // snapshot, convertido desde numeric string
  product?: ProductFull | null;
}

export interface Order {
  id: string;
  customerId: string;
  status: OrderStatus;
  total: number; // convertido desde numeric string
  shippingAddress: string;
  notes: string | null;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export type OrderSummary = Order & {
  items: OrderItem[];
};

export type OrderFull = Order & {
  customer: Customer | null;
  items: OrderItem[];
};

// ── Datos de la tienda (los edita Kristen en el panel) ───────

/** Monedas que la tienda puede mostrar (ver src/shared/lib/money.ts). */
export type CurrencyCode = "BOB" | "USD" | "COP" | "PEN" | "ARS" | "CLP" | "MXN" | "EUR";

export interface StoreSettings {
  orderWhatsapp: string; // solo dígitos, con indicativo (ej. 59171234567); "" = sin configurar
  currency: CurrencyCode; // moneda en la que se muestran los precios
  heroImages: string[]; // fotos del fondo de la portada, en el orden en que se muestran
  aboutText: string; // «Sobre mí» (página /nosotros); párrafos separados por línea en blanco
  aboutImage: string; // foto de «Sobre mí»; "" = sin foto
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

export interface CreateOrderInput {
  customerId: string;
  items: CartItem[];
  shippingAddress: string;
  notes?: string;
}

export interface UpsertCustomerInput {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
}
