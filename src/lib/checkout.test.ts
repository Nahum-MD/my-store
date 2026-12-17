import { describe, expect, it } from "vitest";

import { buildCheckoutLines, checkoutRequestSchema, type CheckoutProduct } from "@/lib/checkout";

const ID_CUADERNO = "11111111-1111-4111-8111-111111111111";
const ID_PLUMAS = "22222222-2222-4222-8222-222222222222";

const products: CheckoutProduct[] = [
  { id: ID_CUADERNO, name: "Cuaderno", price_cents: 4500, stock: 10, image_url: null },
  { id: ID_PLUMAS, name: "Plumas", price_cents: 12900, stock: 2, image_url: null },
];

describe("buildCheckoutLines", () => {
  it("usa el precio de la base de datos y calcula el total", () => {
    const result = buildCheckoutLines(
      [
        { productId: ID_CUADERNO, quantity: 2 },
        { productId: ID_PLUMAS, quantity: 1 },
      ],
      products,
    );

    expect(result).toEqual({
      ok: true,
      totalCents: 4500 * 2 + 12900,
      lines: [
        { productId: ID_CUADERNO, name: "Cuaderno", unitPriceCents: 4500, quantity: 2, imageUrl: null },
        { productId: ID_PLUMAS, name: "Plumas", unitPriceCents: 12900, quantity: 1, imageUrl: null },
      ],
    });
  });

  it("suma cantidades si un producto viene repetido", () => {
    const result = buildCheckoutLines(
      [
        { productId: ID_CUADERNO, quantity: 1 },
        { productId: ID_CUADERNO, quantity: 2 },
      ],
      products,
    );
    expect(result.ok && result.lines[0].quantity).toBe(3);
  });

  it("falla si un producto ya no existe o está inactivo", () => {
    const result = buildCheckoutLines(
      [{ productId: "33333333-3333-4333-8333-333333333333", quantity: 1 }],
      products,
    );
    expect(result.ok).toBe(false);
  });

  it("falla si no hay existencias suficientes", () => {
    const result = buildCheckoutLines([{ productId: ID_PLUMAS, quantity: 3 }], products);
    expect(result).toEqual({
      ok: false,
      error: 'Solo quedan 2 piezas de "Plumas". Ajusta la cantidad para continuar.',
    });
  });

  it("usa singular cuando queda una sola pieza", () => {
    const result = buildCheckoutLines(
      [{ productId: ID_PLUMAS, quantity: 2 }],
      [{ ...products[1], stock: 1 }],
    );
    expect(result).toEqual({
      ok: false,
      error: 'Solo queda 1 pieza de "Plumas". Ajusta la cantidad para continuar.',
    });
  });
});

describe("checkoutRequestSchema", () => {
  it("acepta un carrito válido", () => {
    expect(checkoutRequestSchema.safeParse([{ productId: ID_CUADERNO, quantity: 1 }]).success).toBe(true);
  });

  it("rechaza carritos vacíos, cantidades fuera de rango e IDs inválidos", () => {
    expect(checkoutRequestSchema.safeParse([]).success).toBe(false);
    expect(checkoutRequestSchema.safeParse([{ productId: ID_CUADERNO, quantity: 0 }]).success).toBe(false);
    expect(checkoutRequestSchema.safeParse([{ productId: ID_CUADERNO, quantity: 11 }]).success).toBe(false);
    expect(checkoutRequestSchema.safeParse([{ productId: "no-es-uuid", quantity: 1 }]).success).toBe(false);
  });
});