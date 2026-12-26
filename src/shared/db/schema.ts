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
  jsonb,
  index,
  check,
  unique,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import type { SocialLink } from "../domain/types";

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
    // Descripción detallada (texto largo de la página del producto); '' = sin texto
    details: text("details").notNull().default(""),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
    // Precio anterior (opcional): si es mayor que price, el producto sale en Ofertas
    compareAtPrice: numeric("compare_at_price", { precision: 10, scale: 2 }),
    // Costo de adquisición (lo que le costó a Kristen). Solo el panel lo lee; null = sin dato
    costPrice: numeric("cost_price", { precision: 10, scale: 2 }),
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
    check("products_price_check", sql`${t.price} >= 0`),
    check(
      "products_compare_at_price_check",
      sql`${t.compareAtPrice} IS NULL OR ${t.compareAtPrice} >= 0`,
    ),
    check("products_cost_price_check", sql`${t.costPrice} IS NULL OR ${t.costPrice} >= 0`),
    // Impide confirmar un pedido sin stock (ver trigger sync_sale_count)
    check("products_count_check", sql`${t.count} >= 0`),
    check("products_sale_count_check", sql`${t.saleCount} >= 0`),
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
    // Número que ve la clienta y busca Kristen (#1001, #1002…)
    number: integer("number")
      .notNull()
      .unique("orders_number_unique")
      .generatedByDefaultAsIdentity({ startWith: 1001 }),
    // Pedidos sin cuenta: customer_id queda null y los datos van en el pedido
    customerId: uuid("customer_id").references(() => customers.id),
    customerName: text("customer_name").notNull().default(""),
    customerPhone: text("customer_phone").notNull().default(""),
    // Huella de la conexión (hash de la IP con sal; nunca la IP): límite de pedidos seguidos
    clientHash: text("client_hash"),
    status: orderStatusEnum("status").notNull().default("pending"),
    total: numeric("total", { precision: 10, scale: 2 }).notNull(),
    // Entrega en Bolivia. Default '' para los pedidos anteriores (solo tenían la dirección)
    shippingDepartment: text("shipping_department").notNull().default(""),
    shippingCity: text("shipping_city").notNull().default(""),
    // Barrio o zona (opcional)
    shippingNeighborhood: text("shipping_neighborhood").notNull().default(""),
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
    index("orders_created_at_idx").on(t.createdAt.desc()),
    index("orders_client_hash_created_at_idx").on(t.clientHash, t.createdAt),
    index("orders_customer_phone_created_at_idx").on(t.customerPhone, t.createdAt),
    check("orders_total_check", sql`${t.total} >= 0`),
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
    // Snapshot del nombre y precio al momento del pedido — no cambian si el producto cambia
    productName: text("product_name").notNull().default(""),
    quantity: integer("quantity").notNull(),
    unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
    // Copia del costo del producto al pedir (para la ganancia). null = el producto no tenía costo
    unitCost: numeric("unit_cost", { precision: 10, scale: 2 }),
  },
  (t) => [
    unique("order_items_order_product_unique").on(t.orderId, t.productId),
    check("order_items_quantity_check", sql`${t.quantity} > 0`),
    check("order_items_unit_price_check", sql`${t.unitPrice} >= 0`),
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
  // Marca: nombre, logos (modo claro y oscuro) e ícono de la pestaña. "" = el de siempre (site.config.ts)
  storeName: text("store_name").notNull().default(""),
  logoLight: text("logo_light").notNull().default(""),
  logoDark: text("logo_dark").notNull().default(""),
  favicon: text("favicon").notNull().default(""),
  // Textos de la portada (hero). "" = no se muestra; sin título se usa el nombre de la tienda
  heroEyebrow: text("hero_eyebrow").notNull().default(""),
  heroTitle: text("hero_title").notNull().default(""),
  heroSubtitle: text("hero_subtitle").notNull().default(""),
  heroText: text("hero_text").notNull().default(""),
  // Número personal de Kristen para agendar citas de maquillaje desde la portada (solo dígitos,
  // con indicativo). "" = la portada no muestra el formulario de cita
  appointmentWhatsapp: text("appointment_whatsapp").notNull().default(""),
  // Cuentas de redes sociales [{ platform, url, isPrimary }], en el orden en que se agregaron
  socialLinks: jsonb("social_links").$type<SocialLink[]>().notNull().default([]),
  // Margen mínimo (% del precio). El panel avisa si un producto gana menos. Solo lo lee el panel
  minMarginPercent: integer("min_margin_percent").notNull().default(30),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}).enableRLS();

// ── Store Policies ────────────────────────────────────────────
// Datos legales y textos de las políticas que Kristen edita en el panel. Una sola fila (id 'main').
// Tabla aparte de store_settings: si falla, la tienda sigue funcionando sin políticas.
export const storePolicies = pgTable("store_policies", {
  id: text("id").primaryKey().default("main"),
  // Responsable de la tienda y de los datos personales (D.S. 1793, art. 56)
  ownerName: text("owner_name").notNull().default(""),
  taxId: text("tax_id").notNull().default(""),
  address: text("address").notNull().default(""),
  // Formas de pago (QR, transferencia) y envíos; salen en «Términos y condiciones»
  paymentText: text("payment_text").notNull().default(""),
  paymentQr: text("payment_qr").notNull().default(""),
  shippingText: text("shipping_text").notNull().default(""),
  // Textos de las páginas /privacidad, /terminos y /devoluciones. "" = página sin publicar
  privacyText: text("privacy_text").notNull().default(""),
  termsText: text("terms_text").notNull().default(""),
  returnsText: text("returns_text").notNull().default(""),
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
