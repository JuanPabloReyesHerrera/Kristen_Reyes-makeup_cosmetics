import type { Viewport } from "next";
import type { ReactNode } from "react";
import { Footer, Navbar, type NavSubLink } from "@/features/navigation";
import { OrderPhoneProvider } from "@/features/cart";
import { catalogRepository, categoryHref } from "@/features/catalog";
import { getStoreBrand, getStoreSettings } from "@/features/settings";
import { getStorePolicies, publishedLinks } from "@/features/policies";
import { CurrencyProvider } from "@/shared/lib/currency-context";
import { DEFAULT_CURRENCY } from "@/shared/lib/money";

// La página llega hasta los bordes del iPhone, también detrás de la barra de Safari. Lo que
// no debe quedar tapado usa env(safe-area-inset-*): este layout, el menú, el pie y SheetFooter.
export const viewport: Viewport = { viewportFit: "cover" };

/** Datos de la tienda (los edita Kristen en /admin/settings). Si la base falla, valores por defecto. */
async function storeSettings() {
  try {
    return await getStoreSettings();
  } catch {
    return { orderWhatsapp: "", currency: DEFAULT_CURRENCY, socialLinks: [] };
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
  const [settings, categories, brand, policies] = await Promise.all([
    storeSettings(),
    menuCategories(),
    getStoreBrand(),
    getStorePolicies(),
  ]);
  return (
    <CurrencyProvider currency={settings.currency}>
      <OrderPhoneProvider phone={settings.orderWhatsapp}>
        <div className="flex min-h-full flex-1 flex-col pt-navbar pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
          <Navbar categories={categories} brand={brand} />
          {children}
          <Footer whatsapp={settings.orderWhatsapp} name={brand.name} socials={settings.socialLinks} policies={publishedLinks(policies)} />
        </div>
      </OrderPhoneProvider>
    </CurrencyProvider>
  );
}
