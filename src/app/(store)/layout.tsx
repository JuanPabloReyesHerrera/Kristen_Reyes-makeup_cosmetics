import type { ReactNode } from "react";
import { Footer, Navbar, type NavSubLink } from "@/features/navigation";
import { OrderPhoneProvider } from "@/features/cart";
import { catalogRepository, categoryHref } from "@/features/catalog";
import { getStoreBrand, getStoreSettings } from "@/features/settings";
import { CurrencyProvider } from "@/shared/lib/currency-context";
import { DEFAULT_CURRENCY } from "@/shared/lib/money";

/** Datos de la tienda (los edita Kristen en /admin/settings). Si la base falla, valores por defecto. */
async function storeSettings() {
  try {
    return await getStoreSettings();
  } catch {
    return { orderWhatsapp: "", currency: DEFAULT_CURRENCY };
  }
}

/** Categorías principales para el menú. Si la base falla, el menú va sin ellas. */
async function menuCategories(): Promise<NavSubLink[]> {
  try {
    const categories = await catalogRepository.listCategories();
    return categories
      .filter((c) => !c.parentId)
      .map((c) => ({ label: c.name, href: categoryHref(c.slug), description: c.description ?? undefined }));
  } catch {
    return [];
  }
}

// Layout de la tienda pública: menú con categorías, carrito, moneda y pie.
export default async function StoreLayout({ children }: { children: ReactNode }) {
  const [settings, categories, brand] = await Promise.all([storeSettings(), menuCategories(), getStoreBrand()]);
  return (
    <CurrencyProvider currency={settings.currency}>
      <OrderPhoneProvider phone={settings.orderWhatsapp}>
        <div className="flex min-h-full flex-1 flex-col pt-navbar">
          <Navbar categories={categories} brand={brand} />
          {children}
          <Footer whatsapp={settings.orderWhatsapp} name={brand.name} />
        </div>
      </OrderPhoneProvider>
    </CurrencyProvider>
  );
}
