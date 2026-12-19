import type { Metadata } from "next";
import { ContactPage } from "@/features/landing";
import { getStoreSettings } from "@/features/settings";

export const metadata: Metadata = { title: "Contacto" };
export const revalidate = 60;

export default async function ContactRoute() {
  const settings = await getStoreSettings().catch(() => null);
  return <ContactPage whatsapp={settings?.orderWhatsapp ?? ""} socials={settings?.socialLinks ?? []} />;
}
