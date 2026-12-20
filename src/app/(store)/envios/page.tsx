import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorePolicies, PolicyPage, SHIPPING_PAGE } from "@/features/policies";

export const metadata: Metadata = { title: SHIPPING_PAGE.title };
export const revalidate = 60;

export default async function ShippingRoute() {
  const policies = await getStorePolicies();
  // Sin texto (o sin base), la página no está publicada.
  if (!policies?.shippingText) notFound();
  return <PolicyPage title={SHIPPING_PAGE.title} text={policies.shippingText} policies={policies} />;
}
