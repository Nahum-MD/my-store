"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { maxQuantityFor, type ProductForCart } from "@/lib/cart";
import { useCart } from "@/lib/cart-store";

type AddToCartButtonProps = {
  product: ProductForCart;
};

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const { items, add } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timeoutId = setTimeout(() => setJustAdded(false), 1500);
    return () => clearTimeout(timeoutId);
  }, [justAdded]);

  const inCart = items.find((item) => item.productId === product.productId)?.quantity ?? 0;
  const max = maxQuantityFor(product.stock);
  const soldOut = max === 0;
  const reachedMax = !soldOut && inCart >= max;

  function handleClick() {
    add(product);
    setJustAdded(true);
  }

  let label = "Agregar al carrito";
  if (soldOut) label = "Agotado";
  else if (reachedMax) label = "Máximo en el carrito";
  else if (justAdded) label = "Agregado ✓";

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={soldOut || reachedMax}
        className="btn-primary w-full py-4"
      >
        {label}
      </button>
      {/* La línea siempre ocupa su espacio, para que "Detalles" no baje al cargar. */}
      <p className="min-h-5 text-center text-sm text-stone-600">
        {inCart > 0 && (
          <>
            Tienes {inCart} en el{" "}
            <Link href="/carrito" className="link-underline">
              carrito
            </Link>
            .
          </>
        )}
      </p>
    </div>
  );
}