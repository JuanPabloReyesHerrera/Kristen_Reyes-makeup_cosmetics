import type { Metadata } from "next";
import { SalesPage } from "@/features/admin";

export const metadata: Metadata = { title: "Ventas" };

export default function SalesRoute() {
  return <SalesPage />;
}
