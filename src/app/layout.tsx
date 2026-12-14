import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: {
    default: "Lumen · Papelería",
    template: "%s · Lumen",
  },
  description:
    "Papelería para escribir, dibujar y organizarte. Tienda de demostración construida con Next.js, TypeScript, Supabase y Stripe.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${newsreader.variable} flex min-h-dvh flex-col font-sans antialiased`}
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