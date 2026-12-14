"use client";

import Image from "next/image";
import Link from "next/link";

import { useCart, useIsClient } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

import { CheckoutButton } from "@/components/checkout-button";

export function CartView() {
  const isClient = useIsClient();
  const { items, count, subtotalCents, update, remove, clear } = useCart();

  if (!isClient) {
    return <p className="mt-8 text-stone-500">Cargando carrito…</p>;
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-start gap-4">
        <p className="text-stone-600">Tu carrito está vacío.</p>
        <Link
          href="/productos"
          className="rounded-md bg-stone-900 px-5 py-3 text-sm font-medium text-white hover:bg-stone-700"
        >
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-3">
      <ul className="divide-y divide-stone-200 border-y border-stone-200 lg:col-span-2">
        {items.map((item, index) => (
          <li key={item.productId} className="flex gap-4 py-6">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-md bg-stone-100">
            {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt=""
                  fill
                  sizes="96px"
                  loading={index < 3 ? "eager" : "lazy"}
                  className="object-cover"
                />
              ) : null}
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <div className="flex justify-between gap-4">
                <Link href={`/productos/${item.slug}`} className="font-medium hover:underline">
                  {item.name}
                </Link>
                <p className="font-medium">{formatPrice(item.priceCents * item.quantity)}</p>
              </div>
              <p className="text-sm text-stone-500">{formatPrice(item.priceCents)} c/u</p>

              <div className="mt-auto flex items-center gap-4">
                <div className="flex items-center rounded-md border border-stone-300">
                  <button
                    type="button"
                    onClick={() => update(item.productId, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    aria-label={`Quitar uno de ${item.name}`}
                    className="px-3 py-1 disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm" aria-live="polite">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => update(item.productId, item.quantity + 1)}
                    disabled={item.quantity >= item.maxQuantity}
                    aria-label={`Agregar uno de ${item.name}`}
                    className="px-3 py-1 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(item.productId)}
                  className="text-sm text-stone-500 underline hover:text-stone-900"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-lg border border-stone-200 p-6">
        <h2 className="text-lg font-semibold">Resumen</h2>
        <dl className="mt-4 flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-stone-600">Artículos</dt>
            <dd>{count}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Subtotal</dt>
            <dd>{formatPrice(subtotalCents)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-stone-500">
          Los precios y existencias se confirman al pagar.
        </p>

        <CheckoutButton items={items} />

        <button
          type="button"
          onClick={clear}
          className="mt-3 w-full text-sm text-stone-500 underline hover:text-stone-900"
        >
          Vaciar carrito
        </button>
      </aside>
    </div>
  );
}