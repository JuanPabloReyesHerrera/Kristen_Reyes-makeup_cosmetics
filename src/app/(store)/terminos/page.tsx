import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorePolicies, PolicyPage, POLICY_PAGES } from "@/features/policies";

const PAGE = POLICY_PAGES.find((page) => page.key === "termsText")!;

export const metadata: Metadata = { title: PAGE.title };
export const revalidate = 60;

export default async function TermsRoute() {
  const policies = await getStorePolicies();
  // Sin texto (o sin base), la página no está publicada.
  if (!policies?.termsText) notFound();
  return <PolicyPage title={PAGE.title} text={policies.termsText} policies={policies} showOwner showPaymentAndShipping />;
}
