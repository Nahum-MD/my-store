import type { Metadata } from "next";
import { Geist } from "next/font/google";

import { SiteHeader } from "@/components/site-header";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Lumen Store",
    template: "%s · Lumen Store",
  },
  description:
    "Papelería en línea de demostración construida con Next.js, TypeScript, Supabase y Stripe.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} bg-white font-sans text-zinc-900 antialiased`}
      >
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}