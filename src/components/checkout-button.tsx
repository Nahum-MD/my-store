"use client";

import { useState, useTransition } from "react";

import type { CartItem } from "@/lib/cart";
import { createCheckoutSession } from "@/lib/checkout-actions";

type CheckoutButtonProps = {
  items: CartItem[];
};

export function CheckoutButton({ items }: CheckoutButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      // Solo mandamos id y cantidad: el servidor decide el precio.
      const result = await createCheckoutSession(
        items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      );
      // Si todo sale bien, la acción redirige a Stripe y nunca llegamos aquí.
      if (result?.error) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="mt-6 flex flex-col gap-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending || items.length === 0}
        className="w-full rounded-md bg-stone-900 px-5 py-3 text-sm font-medium text-white hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Redirigiendo a Stripe…" : "Proceder al pago"}
      </button>
      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}