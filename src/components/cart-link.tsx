"use client";

import Link from "next/link";

import { useCart } from "@/lib/cart-store";

export function CartLink() {
  const { count } = useCart();

  return (
    <Link
      href="/carrito"
      className="flex items-center gap-1 hover:underline"
      aria-label={`Carrito, ${count} ${count === 1 ? "artículo" : "artículos"}`}
    >
      Carrito
      {count > 0 && (
        <span className="rounded-full bg-stone-900 px-2 py-0.5 text-xs font-medium text-white">
          {count}
        </span>
      )}
    </Link>
  );
}