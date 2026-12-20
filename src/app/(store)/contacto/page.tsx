import type { Metadata } from "next";
import { ContactPage } from "@/features/landing";
import { getStoreSettings } from "@/features/settings";
import { getStorePolicies, LegalInfo } from "@/features/policies";

export const metadata: Metadata = { title: "Contacto" };
export const revalidate = 60;

export default async function ContactRoute() {
  const [settings, policies] = await Promise.all([getStoreSettings().catch(() => null), getStorePolicies()]);
  return (
    <ContactPage
      whatsapp={settings?.orderWhatsapp ?? ""}
      socials={settings?.socialLinks ?? []}
      legal={<LegalInfo policies={policies} />}
    />
  );
}
