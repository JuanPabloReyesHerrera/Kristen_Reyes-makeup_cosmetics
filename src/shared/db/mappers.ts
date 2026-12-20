// Mappers internos — traducen filas de Drizzle a tipos de dominio.
// Solo los usan `src/shared/db/` y los `providers/supabase/` de cada feature.
//
// Por qué existen:
//  · Drizzle devuelve numeric como string → convertimos a number
//  · Drizzle devuelve timestamp como Date → convertimos a ISO string
//  · Aísla al resto de la app de los cambios en el esquema de la base

import type {
  categories,
  customers,
  orderItems,
  orders,
  productCharacteristics,
  products,
} from "./schema";

import type {
  Category,
  Customer,
  Order,
  OrderItem,
  Product,
  ProductCharacteristic,
  ProductFull,
  AdminProduct,
} from "@/shared/domain/types";

// ── Filas de la base (inferidas del esquema) ──────────────────

export type CategoryRow = typeof categories.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
export type ProductCharacteristicRow =
  typeof productCharacteristics.$inferSelect;
export type CustomerRow = typeof customers.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;

export type ProductFullRow = ProductRow & {
  category: CategoryRow | null;
  characteristics: ProductCharacteristicRow[];
};

// ── Catálogo ──────────────────────────────────────────────────

export function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? null,
    cover: row.cover ?? null,
    parentId: row.parentId ?? null,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
  };
}

export function toCharacteristic(
  row: ProductCharacteristicRow,
): ProductCharacteristic {
  return { label: row.label, value: row.value };
}

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    categoryId: row.categoryId,
    marca: row.marca,
    name: row.name,
    slug: row.slug,
    description: row.description,
    details: row.details,
    price: parseFloat(row.price), // numeric → number
    compareAtPrice: row.compareAtPrice === null ? null : parseFloat(row.compareAtPrice),
    cover: row.cover,
    images: row.images ?? [],
    count: row.count,
    isActive: row.isActive,
    saleCount: row.saleCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function toProductFull(row: ProductFullRow): ProductFull {
  return {
    ...toProduct(row),
    category: row.category ? toCategory(row.category) : null,
    characteristics: row.characteristics.map(toCharacteristic),
  };
}

/** Solo para el panel (incluye el costo). La tienda usa toProductFull. */
export function toAdminProduct(row: ProductFullRow): AdminProduct {
  return {
    ...toProductFull(row),
    costPrice: row.costPrice === null ? null : parseFloat(row.costPrice),
  };
}

// ── Clientes y órdenes ────────────────────────────────────────

export function toCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? null,
    address: row.address ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

export function toOrderItem(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    productId: row.productId,
    productName: row.productName,
    quantity: row.quantity,
    unitPrice: parseFloat(row.unitPrice), // numeric → number
  };
}

export function toOrder(row: OrderRow & { items: OrderItemRow[] }): Order {
  return {
    id: row.id,
    number: row.number,
    status: row.status,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    shippingDepartment: row.shippingDepartment,
    shippingCity: row.shippingCity,
    shippingNeighborhood: row.shippingNeighborhood,
    shippingAddress: row.shippingAddress,
    notes: row.notes ?? null,
    total: parseFloat(row.total), // numeric → number
    items: row.items.map(toOrderItem),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
