import {
  pgTable,
  pgSchema,
  pgEnum,
  uuid,
  text,
  numeric,
  integer,
  boolean,
  timestamp,
  index,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

// ── Supabase auth schema reference ───────────────────────────
// Permite hacer FK hacia auth.users sin salir de Drizzle
const authSchema = pgSchema("auth");
const authUsers = authSchema.table("users", {
  id: uuid("id").primaryKey(),
});

// ── Enums ─────────────────────────────────────────────────────
export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
]);

// RLS: todas las tablas tienen RLS activado y sin políticas, así la API REST
// de Supabase (publishable key) no puede leerlas ni escribirlas. La app entra
// por Drizzle con el usuario `postgres`, que no está sujeto a RLS.

// ── Categories ────────────────────────────────────────────────
// Jerarquía de dos niveles: parent_id null = categoría principal.
export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    parentId: uuid("parent_id").references((): AnyPgColumn => categories.id),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    cover: text("cover"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("categories_parent_id_idx").on(t.parentId)],
).enableRLS();

// ── Products ──────────────────────────────────────────────────
export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id),
    // Marca del producto (dominio: Product.marca). Default '' para filas ya existentes.
    marca: text("marca").notNull().default(""),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull(),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
    // Precio anterior (opcional): si es mayor que price, el producto sale en Ofertas
    compareAtPrice: numeric("compare_at_price", { precision: 10, scale: 2 }),
    cover: text("cover").notNull(),
    // text[] — default '{}' via sql raw para evitar cast problems
    images: text("images")
      .array()
      .notNull()
      .default(sql`'{}'`),
    count: integer("count").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    saleCount: integer("sale_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    // updated_at lo pone Drizzle en cada update ($onUpdate)
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("products_category_id_idx").on(t.categoryId),
    index("products_is_active_idx").on(t.isActive),
    index("products_sale_count_idx").on(t.saleCount),
  ],
).enableRLS();

// ── Product Characteristics ───────────────────────────────────
export const productCharacteristics = pgTable(
  "product_characteristics",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    value: text("value").notNull(),
  },
  (t) => [index("product_characteristics_product_id_idx").on(t.productId)],
).enableRLS();

// ── Customers ─────────────────────────────────────────────────
// id = mismo uuid de auth.users — no se genera aquí
export const customers = pgTable("customers", {
  id: uuid("id")
    .primaryKey()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  address: text("address"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
}).enableRLS();

// ── Orders ────────────────────────────────────────────────────
export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id),
    status: orderStatusEnum("status").notNull().default("pending"),
    total: numeric("total", { precision: 10, scale: 2 }).notNull(),
    shippingAddress: text("shipping_address").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("orders_customer_id_idx").on(t.customerId),
    index("orders_status_idx").on(t.status),
  ],
).enableRLS();

// ── Order Items ───────────────────────────────────────────────
export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    quantity: integer("quantity").notNull(),
    // Snapshot del precio al momento de compra — desacoplado de products.price
    unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  },
  (t) => [
    index("order_items_order_id_idx").on(t.orderId),
    index("order_items_product_id_idx").on(t.productId),
  ],
).enableRLS();

// ── Store Settings ────────────────────────────────────────────
// Datos de la tienda que Kristen edita desde el panel. Una sola fila (id 'main').
export const storeSettings = pgTable("store_settings", {
  id: text("id").primaryKey().default("main"),
  // Número que recibe los pedidos por WhatsApp (solo dígitos, con indicativo)
  orderWhatsapp: text("order_whatsapp").notNull().default(""),
  // Moneda en que se muestran los precios (código ISO 4217, ver shared/lib/money.ts)
  currency: text("currency").notNull().default("BOB"),
  // Fotos del fondo de la portada (URL públicas), en el orden en que se muestran
  heroImages: text("hero_images")
    .array()
    .notNull()
    .default(sql`'{}'`),
  // «Sobre mí» de la página /nosotros
  aboutText: text("about_text").notNull().default(""),
  aboutImage: text("about_image").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}).enableRLS();

// ── Relations (Drizzle Query Builder) ─────────────────────────

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: "category_parent",
  }),
  children: many(categories, { relationName: "category_parent" }),
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  characteristics: many(productCharacteristics),
}));

export const productCharacteristicsRelations = relations(
  productCharacteristics,
  ({ one }) => ({
    product: one(products, {
      fields: [productCharacteristics.productId],
      references: [products.id],
    }),
  }),
);

export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

// ── Types inferidos ───────────────────────────────────────────
// export type Category = typeof categories.$inferSelect;
// export type NewCategory = typeof categories.$inferInsert;
// export type Product = typeof products.$inferSelect;
// export type NewProduct = typeof products.$inferInsert;
// export type ProductCharacteristic = typeof productCharacteristics.$inferSelect;
// export type NewProductCharacteristic =
//   typeof productCharacteristics.$inferInsert;
// export type Customer = typeof customers.$inferSelect;
// export type NewCustomer = typeof customers.$inferInsert;
// export type Order = typeof orders.$inferSelect;
// export type NewOrder = typeof orders.$inferInsert;
// export type OrderItem = typeof orderItems.$inferSelect;
// export type NewOrderItem = typeof orderItems.$inferInsert;
// export type OrderStatus = (typeof orderStatusEnum.enumValues)[number];
