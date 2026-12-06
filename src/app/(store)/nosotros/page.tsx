import type { Metadata } from "next";
import { AboutPage } from "@/features/landing";
import { getStoreSettings } from "@/features/settings";
import { siteConfig } from "@/shared/config/site.config";

export const metadata: Metadata = { title: "Nosotros" };
export const revalidate = 60;

export default async function AboutRoute() {
  const settings = await getStoreSettings().catch(() => null);
  return (
    <AboutPage
      name={siteConfig.name}
      text={settings?.aboutText ?? ""}
      image={settings?.aboutImage ?? ""}
    />
  );
}
