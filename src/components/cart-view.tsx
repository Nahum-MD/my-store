"use client";

import Image from "next/image";
import Link from "next/link";

import { CheckoutButton } from "@/components/checkout-button";
import { useCart, useIsClient } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

const stepperButtonClass =
  "flex size-9 items-center justify-center text-lg transition-[background-color,transform] duration-150 ease-out hover:bg-paper-deep active:scale-90 disabled:opacity-30 disabled:hover:bg-transparent disabled:active:scale-100";

export function CartView() {
  const isClient = useIsClient();
  const { items, count, subtotalCents, update, remove, clear } = useCart();

  if (!isClient) {
    return <p className="mt-10 text-stone-500">Cargando carrito…</p>;
  }

  if (items.length === 0) {
    return (
      <div className="mt-16 flex flex-col items-center gap-5 text-center">
        <p className="font-serif text-2xl">Tu carrito está vacío.</p>
        <p className="text-sm text-stone-600">Agrega algo que te guste y aquí lo guardamos.</p>
        <Link href="/productos" className="btn-primary">
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-3">
      <ul className="divide-y divide-stone-200 border-y border-stone-200 lg:col-span-2">
        {items.map((item, index) => (
          <li key={item.productId} className="flex gap-5 py-6">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-sm bg-paper-deep sm:size-28">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt=""
                  fill
                  sizes="112px"
                  loading={index < 3 ? "eager" : "lazy"}
                  className="object-cover"
                />
              ) : null}
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <div className="flex justify-between gap-4">
                <Link
                  href={`/productos/${item.slug}`}
                  className="min-w-0 font-serif text-lg leading-snug hover:text-accent"
                >
                  {item.name}
                </Link>
                <p className="shrink-0 font-medium whitespace-nowrap tabular-nums">
                  {formatPrice(item.priceCents * item.quantity)}
                </p>
              </div>
              <p className="text-sm text-stone-500">{formatPrice(item.priceCents)} c/u</p>

              <div className="mt-auto flex items-center gap-5 pt-3">
                <div className="flex items-center rounded-sm border border-stone-300">
                  <button
                    type="button"
                    onClick={() => update(item.productId, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    aria-label={`Quitar uno de ${item.name}`}
                    className={stepperButtonClass}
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
                    className={stepperButtonClass}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(item.productId)}
                  className="link-underline text-sm text-stone-500 hover:text-ink"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-sm border border-stone-200 bg-paper-deep p-6 lg:sticky lg:top-24">
        <h2 className="font-serif text-2xl">Resumen</h2>
        <dl className="mt-5 flex flex-col gap-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-stone-600">Artículos</dt>
            <dd>{count}</dd>
          </div>
          <div className="flex justify-between border-t border-stone-300 pt-3 text-base font-semibold">
            <dt>Subtotal</dt>
            <dd>{formatPrice(subtotalCents)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-stone-500">
          Los precios y existencias se confirman al pagar.
        </p>

        <CheckoutButton items={items} />

        <button
          type="button"
          onClick={clear}
          className="link-underline mt-4 w-full text-center text-sm text-stone-500 hover:text-ink"
        >
          Vaciar carrito
        </button>
      </aside>
    </div>
  );
}