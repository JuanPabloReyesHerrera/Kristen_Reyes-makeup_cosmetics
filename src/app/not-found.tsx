import type { Metadata } from "next";
import { NotFoundView } from "@/features/navigation";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

// Direcciones que no existen en ninguna ruta (sin menú: no pasan por el layout de la tienda).
export default function NotFound() {
  return <NotFoundView />;
}
