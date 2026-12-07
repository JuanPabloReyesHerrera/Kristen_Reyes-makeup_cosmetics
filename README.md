# Kristen Makeup & Cosmetics — E-Commerce

Luxury editorial e-commerce platform built for Kristen. Includes a public storefront (product catalog, cart, WhatsApp checkout) and a custom admin panel (products, orders, inventory).

---

## Stack

- **Next.js 16** (App Router, TypeScript, React 19)
- **Tailwind v4** (OKLCH colors, `@theme inline`)
- **shadcn/ui**, Lucide icons
- **Supabase** + **Drizzle ORM**
- **Zustand** (cart state, localStorage persisted)
- **pnpm** (package manager)

**Design:** Velvet Mauve (light) / Midnight Plum (dark) | Playfair Display + DM Sans

---

## Quick Start

```bash
# Install dependencies
pnpm install

# Variables: copy .env.example to .env.local and fill it in
cp .env.example .env.local

# Apply migrations to Supabase (requires explicit authorization)
pnpm db:migrate

# Dev server
pnpm dev -p 3100
```

---

## Architecture (Screaming Architecture)

Instead of organizing code by technical layers (components, hooks, stores), this codebase **screams its business domain**. The structure isolates features so that changes to the core business logic don't ripple across unrelated modules.

```
Pages (App Router Layer)
  ↓
Features / Domains (Catalog, Cart, Checkout, Admin)
  ↓
Shared Components & Core Utilities
  ↓
Database Layer (Drizzle ORM + Supabase RLS)
```

**Key Isolation Principle:** Only the domain mappers and the data-access layer inside each feature know about Drizzle/Supabase. The UI layer and UI components interact strictly with pure domain types.

---

## Project Structure

Modular workflow (one Claude Code chat per module): see `CLAUDE.md` and `docs/`.

```
src/
├── app/                    # Thin routes: (store)/ for the shop, admin/ for the panel
├── features/               # Business domains — each exposes its public API via index.ts
│   ├── landing/            # Hero, background slideshow
│   ├── navigation/         # Navbar (desktop + mobile), footer
│   ├── catalog/            # Product carousel/card, catalog page (filters + infinite scroll)
│   ├── cart/               # Zustand cart, drawer, WhatsApp order message
│   └── admin/              # Admin panel: orders, sales, products, categories, store settings
└── shared/                 # Technical base (no business logic)
    ├── db/                 # Drizzle schema, db/adminDb clients, row → domain mappers
    ├── domain/types.ts     # Pure domain types
    ├── supabase/           # Supabase clients (browser, server, middleware)
    ├── ui/                 # shadcn components
    ├── lib/                # cn()
    └── config/             # site.config (brand data)
```

Data access goes through repository contracts (`<X>Repository`) with a `simulated` provider (sample data) and a `supabase` provider, chosen with `NEXT_PUBLIC_DATA_PROVIDER`.

---

## Database

**7 Tables:** `categories`, `products`, `product_characteristics`, `customers`, `orders`, `order_items`, `store_settings`.

`src/shared/db/schema.ts` + `drizzle/migrations/` are the source of truth (the live database matches them since 2026-12-06). Triggers live in a custom migration (`0005_triggers_stock.sql`). Never use `db:push`.

```bash
# Edit src/shared/db/schema.ts
pnpm db:generate --name <change>   # Create migration (files only)
pnpm db:migrate                    # Apply to the database (requires explicit authorization)
```

---

## Development

**Branches & commits:**

```bash
git checkout -b feature/product-filters
git commit -m "feat: add infinite scroll"
```

**Commands:**

```bash
pnpm dev -p 3100  # Run development server
pnpm db:migrate   # Apply migrations (requires authorization)
pnpm build        # Build production bundle
pnpm check        # TypeScript + ESLint (required before finishing a change)
pnpm db:generate  # Create migration
pnpm db:studio    # Drizzle Studio
```

---

## Deployment

**Vercel:**

1. Connect the GitHub repository.
2. Add environment variables (matching `.env.local`).
3. Push to `main` → automatic deployment.

**Supabase:** migrations are applied with `pnpm db:migrate` (requires explicit authorization). See `docs/AUDITORIA-BASE.md`.

---

## Key Principles

1. **Feature Encapsulation** — Keep components, hooks, and state management grouped by feature domain. Avoid cross-feature contamination.
2. **Decouple Code from DB** — Features use pure TypeScript domain definitions. Prices are `number`, dates are ISO 8601 strings. No raw DB entities allowed in presentation components.
3. **Props-Driven UI First** — Build interfaces as pure presentational components, then connect hooks and feature-stores.
4. **Surgical Edits** — Favor targeted adjustments within specific feature directories over sweeping layout refactors.
5. **Simplest Implementation** — Write standard React and Next.js. Avoid custom boilerplate or excessive architectural abstractions.

---

## Features

**Storefront:** Infinite scroll catalog, multi-category filters, persisted sliding cart, seamless WhatsApp checkout integration, OKLCH-powered dark mode.

**Admin Panel:** Analytical metrics dashboard, robust product CRUD, interactive order manager, category updater, and customer interaction logs. _(Planned — today: products CRUD with sample data.)_

**Backend & Security:** Supabase authentication, strict Row Level Security (RLS) policies, compile-safe Drizzle bindings, and localized REST API routes. _(Planned — not wired yet.)_

---

## Colors & Tokens

Theme specifications live inside `globals.css` using the modern OKLCH palette. Styling tokens map dynamically:

- `--color-background`, `--color-primary`, `--color-border`
- Utilized in Tailwind via: `bg-background`, `text-primary`, `border-border`
- Radii scales: Base `--radius` (10px) with structural variations (`-sm`, `-md`, `-lg`, `-xl`).

---

## Contact

- **Lead Developer:** Juan Pablo
- **Client:** Kristen (Makeup Artist & Cosmetics brand)
- **Status:** Active Development

---

**Last Updated:** December 2026
