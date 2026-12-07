import type { Metadata } from "next";
import { AboutPage } from "@/features/landing";
import { getStoreBrand, getStoreSettings } from "@/features/settings";

export const metadata: Metadata = { title: "Nosotros" };
export const revalidate = 60;

export default async function AboutRoute() {
  const [settings, brand] = await Promise.all([getStoreSettings().catch(() => null), getStoreBrand()]);
  return (
    <AboutPage
      name={brand.name}
      text={settings?.aboutText ?? ""}
      image={settings?.aboutImage ?? ""}
    />
  );
}
