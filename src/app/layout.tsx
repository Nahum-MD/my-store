import type { Metadata, Viewport } from "next";
import { Geist, Newsreader } from "next/font/google";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";


import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

// URL pública del sitio: la necesitan las vistas previas al compartir (deben ser absolutas).
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Lumen · Papelería",
    template: "%s · Lumen",
  },
  description:
    "Papelería para escribir, dibujar y organizarte. Tienda de demostración construida con Next.js, TypeScript, Supabase y Stripe.",
  openGraph: {
    siteName: "Lumen",
    locale: "es_MX",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: "#1c1917", // color de la barra de aviso: la barra del navegador combina con ella
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${newsreader.variable} flex min-h-svh flex-col font-sans antialiased`}
      >
        <div className="bg-ink px-4 py-2 text-center text-xs tracking-wide text-paper">
          Tienda de demostración: los pagos están en modo de prueba. Usa la tarjeta{" "}
          <span className="font-mono">4242 4242 4242 4242</span>.
        </div>
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}