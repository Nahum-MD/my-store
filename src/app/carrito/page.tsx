import type { Metadata } from "next";

import { CartView } from "@/components/cart-view";

export const metadata: Metadata = {
  title: "Carrito",
};

export default function CartPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="border-b border-stone-200 pb-8">
        <p className="eyebrow">Tu selección</p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight md:text-5xl">Carrito</h1>
      </header>
      <CartView />
    </main>
  );
}