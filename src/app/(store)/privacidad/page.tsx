import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorePolicies, PolicyPage, POLICY_PAGES } from "@/features/policies";

const PAGE = POLICY_PAGES.find((page) => page.key === "privacyText")!;

export const metadata: Metadata = { title: PAGE.title };
export const revalidate = 60;

export default async function PrivacyRoute() {
  const policies = await getStorePolicies();
  // Sin texto (o sin base), la página no está publicada.
  if (!policies?.privacyText) notFound();
  return <PolicyPage title={PAGE.title} text={policies.privacyText} policies={policies} showOwner />;
}
