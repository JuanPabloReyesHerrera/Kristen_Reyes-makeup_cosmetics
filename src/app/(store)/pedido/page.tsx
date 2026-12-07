import type { Metadata } from "next";
import { CheckoutPage } from "@/features/cart";

export const metadata: Metadata = { title: "Confirmar pedido", robots: { index: false } };

export default function CheckoutRoute() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 md:px-8 md:py-20">
      <CheckoutPage />
    </main>
  );
}
