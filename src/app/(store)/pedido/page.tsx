import type { Metadata } from "next";
import { CheckoutPage } from "@/features/cart";
import { getStorePolicies, publishedLinks } from "@/features/policies";

export const metadata: Metadata = { title: "Confirmar pedido", robots: { index: false } };

export const revalidate = 60;

export default async function CheckoutRoute() {
  const policies = publishedLinks(await getStorePolicies());
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 md:px-8 md:py-20">
      <CheckoutPage policies={policies} />
    </main>
  );
}
