import type { Metadata } from "next";
import "./globals.css";
import { Playfair_Display, DM_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes"; // o tu ruta de importación
import { getStoreBrand, getStoreSettings } from "@/features/settings";
import { siteUrl } from "@/shared/config/site.config";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-dm-sans",
  display: "swap",
});

/* ─────────────────────────────────────────────────────────
   METADATA
───────────────────────────────────────────────────────── */
// Nombre e ícono salen de Datos de la tienda. Sin app/favicon.ico: taparía el que suba Kristen.
export async function generateMetadata(): Promise<Metadata> {
  const [brand, settings] = await Promise.all([
    getStoreBrand(),
    getStoreSettings().catch(() => null),
  ]);
  const title = `${brand.name} — Makeup & Beauty`;
  // Imagen al compartir un enlace (WhatsApp, Facebook…): la primera foto de portada.
  // Los productos ponen la suya en su propia metadata.
  const shareImage = settings?.heroImages[0];
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${brand.name}`,
    },
    icons: brand.favicon ? { icon: brand.favicon } : undefined,
    description:
      "Fórmulas luminosas para cada tono de piel. Descubre nuestra colección de makeup premium.",
    openGraph: {
      siteName: brand.name,
      type: "website",
      locale: "es_BO",
      images: shareImage ? [shareImage] : undefined,
    },
    twitter: { card: shareImage ? "summary_large_image" : "summary" },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${playfair.variable} ${dmSans.variable} h-full antialiased scrollbar-none [&::-webkit-scrollbar]:hidden`}
    >
      <body className="min-h-full flex flex-col no-scrollbar">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {/* El menú de la tienda está en app/(store)/layout.tsx; el panel tiene el suyo. */}
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
