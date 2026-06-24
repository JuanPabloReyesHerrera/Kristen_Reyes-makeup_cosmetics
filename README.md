# Kristen Makeup & Cosmetics — E-Commerce

Luxury editorial e-commerce platform built for Kristen. Includes a public storefront (product catalog, cart, WhatsApp checkout) and a custom admin panel (products, orders, inventory).

---

## Stack

- **Next.js 15+** (App Router, TypeScript)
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

# Set up env vars (.env.local)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_KRISTEN_WHATSAPP=+57xxxxxxxxx

# Push schema to Supabase
pnpm db:push

# Dev server
pnpm dev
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

```
├── app/                          # Routing Layer (Next.js App Router entrypoints)
│   ├── page.tsx, products/, admin/, api/
├── src/
│   ├── features/                 # Core Business Domains (The architecture screams!)
│   │   ├── catalog/              # Infinite scroll, product display, filters
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── catalog.store.ts
│   │   │   └── catalog.types.ts
│   │   ├── cart/                 # Shopping cart state and persistent storage
│   │   │   ├── components/
│   │   │   └── cart.store.ts
│   │   ├── checkout/             # WhatsApp order formatting and dispatch
│   │   │   └── checkout.service.ts
│   │   └── admin/                # Dashboard management & product/order CRUDs
│   │       ├── components/
│   │       └── admin.hooks.ts
│   │
│   ├── shared/                   # Cross-cutting, non-domain infrastructure
│   │   ├── components/ui/        # Reusable primitives (shadcn)
│   │   ├── db/                   # Database clients & master schema definitions
│   │   │   ├── schema.ts         # Drizzle schema (6 tables)
│   │   │   └── client.ts         # Supabase client setup
│   │   └── utils/                # Pure helper functions
│   └── globals.css               # Tailwind + color tokens
├── public/icons/sprite.svg       # SVG icon sprite
```

---

## Database

**6 Tables:** `categories`, `products`, `product_characteristics`, `customers`, `orders`, `order_items`.

Schema changes:

```bash
# Edit src/shared/db/schema.ts
pnpm db:generate  # Create migration
pnpm db:push      # Apply migration to database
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
pnpm dev          # Run development server
pnpm db:push      # Push migrations directly
pnpm build        # Build production bundle
pnpm type-check   # Run TypeScript validations
pnpm lint         # Run linter
```

---

## Deployment

**Vercel:**

1. Connect the GitHub repository.
2. Add environment variables (matching `.env.local`).
3. Push to `main` → automatic deployment.

**Supabase:** Remote migrations execute automatically upon Vercel deployment hooks.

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

**Admin Panel:** Analytical metrics dashboard, robust product CRUD, interactive order manager, category updater, and customer interaction logs.

**Backend & Security:** Supabase authentication, strict Row Level Security (RLS) policies, compile-safe Drizzle bindings, and localized REST API routes.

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

**Last Updated:** June 2026
