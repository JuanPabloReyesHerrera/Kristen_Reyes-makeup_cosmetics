import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell, isAdminAuthRequired } from "@/features/admin";
import { getStoreBrand, getStoreSettings } from "@/features/settings";
import { CurrencyProvider } from "@/shared/lib/currency-context";
import { DEFAULT_CURRENCY } from "@/shared/lib/money";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false },
};

// Todo el panel es dinámico: depende de la sesión de Kristen.
export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const [currency, brand] = await Promise.all([
    getStoreSettings()
      .then((settings) => settings.currency)
      .catch(() => DEFAULT_CURRENCY),
    getStoreBrand(),
  ]);
  return (
    <CurrencyProvider currency={currency}>
      <AdminShell showSignOut={isAdminAuthRequired()} storeName={brand.name}>{children}</AdminShell>
    </CurrencyProvider>
  );
}
