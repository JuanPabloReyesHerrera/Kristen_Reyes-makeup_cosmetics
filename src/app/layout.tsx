import type { Metadata } from "next";
import "./globals.css";
import { Playfair_Display, DM_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes"; // o tu ruta de importación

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
export const metadata: Metadata = {
  title: {
    default: "Kristen Reyes — Makeup & Beauty",
    template: "%s | Kristen Reyes",
  },
  icons: {
    icon: "/favicon.ico", // Ruta relativa a la carpeta public
    // Puedes agregar más formatos si lo deseas:
    // shortcut: "/shortcut-icon.png",
    // apple: "/apple-icon.png",
  },
  description:
    "Fórmulas luminosas para cada tono de piel. Descubre nuestra colección de makeup premium.",
};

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
