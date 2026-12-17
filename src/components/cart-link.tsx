"use client";

import Link from "next/link";

import { useCart } from "@/lib/cart-store";

export function CartLink() {
  const { count } = useCart();

  return (
    <Link
      href="/carrito"
      className="flex items-center gap-1.5 hover:underline"
      aria-label={`Carrito, ${count} ${count === 1 ? "artículo" : "artículos"}`}
    >
      Carrito
      {/* El contador ocupa espacio siempre, aunque esté vacío:
          así nada se recorre cuando aparece al cargar la página. */}
      <span
        aria-hidden="true"
        className={`min-w-6 rounded-full bg-ink px-1.5 py-0.5 text-center text-xs font-medium text-paper tabular-nums ${
          count > 0 ? "" : "invisible"
        }`}
      >
        {count}
      </span>
    </Link>
  );
}