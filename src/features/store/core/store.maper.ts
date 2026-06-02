// // Mappers internos — traducen DB rows a tipos de dominio.
// // No se exportan a través de index.ts; son detalles de implementación.
// //
// // Por qué existen:
// //  · Drizzle devuelve numeric como string → convertimos a number
// //  · Drizzle devuelve timestamp como Date → convertimos a ISO string
// //  · Aísla al resto del store de los cambios en el schema de DB

// import type {
//   Category as DbCategory,
//   Customer as DbCustomer,
//   Order as DbOrder,
//   OrderItem as DbOrderItem,
//   Product as DbProduct,
//   ProductCharacteristic as DbCharacteristic,
// } from "@/db/schema";

// import type {
//   Category,
//   Customer,
//   Order,
//   OrderItem,
//   Product,
//   ProductCharacteristic,
//   ProductWithCategory,
// } from "./types";

// // ── Catálogo ──────────────────────────────────────────────────

// export function toCategory(row: DbCategory): Category {
//   return {
//     id: row.id,
//     name: row.name,
//     slug: row.slug,
//     description: row.description ?? null,
//     cover: row.cover ?? null,
//     createdAt: row.createdAt.toISOString(),
//   };
// }

// export function toCharacteristic(row: DbCharacteristic): ProductCharacteristic {
//   return { label: row.label, value: row.value };
// }

// export function toProduct(row: DbProduct): Product {
//   return {
//     id: row.id,
//     categoryId: row.categoryId,
//     name: row.name,
//     slug: row.slug,
//     description: row.description,
//     price: parseFloat(row.price), // numeric → number
//     cover: row.cover,
//     images: row.images ?? [],
//     count: row.count,
//     isActive: row.isActive,
//     saleCount: row.saleCount,
//     createdAt: row.createdAt.toISOString(),
//     updatedAt: row.updatedAt.toISOString(),
//   };
// }

// export function toProductWithCategory(
//   row: DbProduct & { category: DbCategory | null },
// ): ProductWithCategory {
//   return {
//     ...toProduct(row),
//     category: row.category ? toCategory(row.category) : null,
//   };
// }

// export function toProductFull(
//   row: DbProduct & {
//     category: DbCategory | null;
//     characteristics: DbCharacteristic[];
//   },
// ) {
//   return {
//     ...toProduct(row),
//     category: row.category ? toCategory(row.category) : null,
//     characteristics: row.characteristics.map(toCharacteristic),
//   };
// }

// // ── Clientes y órdenes ────────────────────────────────────────

// export function toCustomer(row: DbCustomer): Customer {
//   return {
//     id: row.id,
//     name: row.name,
//     email: row.email,
//     phone: row.phone ?? null,
//     address: row.address ?? null,
//     createdAt: row.createdAt.toISOString(),
//   };
// }

// export function toOrder(row: DbOrder): Order {
//   return {
//     id: row.id,
//     customerId: row.customerId,
//     status: row.status,
//     total: parseFloat(row.total), // numeric → number
//     shippingAddress: row.shippingAddress,
//     notes: row.notes ?? null,
//     createdAt: row.createdAt.toISOString(),
//     updatedAt: row.updatedAt.toISOString(),
//   };
// }

// export function toOrderItem(
//   row: DbOrderItem & {
//     product?: (DbProduct & { category: DbCategory | null }) | null;
//   },
// ): OrderItem {
//   return {
//     id: row.id,
//     orderId: row.orderId,
//     productId: row.productId,
//     quantity: row.quantity,
//     unitPrice: parseFloat(row.unitPrice), // numeric → number
//     product: row.product ? toProductWithCategory(row.product) : null,
//   };
// }
