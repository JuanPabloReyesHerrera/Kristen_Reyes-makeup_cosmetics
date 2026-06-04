// Tipos de dominio — no dependen de Drizzle, Supabase, ni ningún ORM.
// Si mañana cambia la DB, estos tipos no cambian.

// ── Catálogo ──────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  cover: string | null; // Si es null es una subcategoria
  createdAt: string; // ISO 8601
}

export interface ProductCharacteristic {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  categoryId: string;
  marca: string;
  name: string;
  slug: string;
  description: string;
  price: number; // convertido desde numeric string en el mapper
  cover: string;
  images: string[];
  count: number;
  isActive: boolean;
  saleCount: number;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export type ProductWithCategory = Product & {
  category: Category | null;
};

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
  product?: ProductWithCategory | null;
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
