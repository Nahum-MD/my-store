import { z } from "zod";

import { MAX_QUANTITY_PER_ITEM } from "@/lib/cart";

/** Lo único que aceptamos del navegador: qué producto y cuántos. Nunca el precio. */
export const checkoutRequestSchema = z
  .array(
    z.object({
      productId: z.uuid(),
      quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_ITEM),
    }),
  )
  .min(1)
  .max(50);

export type CheckoutRequestItem = z.infer<typeof checkoutRequestSchema>[number];

/** Datos del producto tal como vienen de la base de datos. */
export type CheckoutProduct = {
  id: string;
  name: string;
  price_cents: number;
  stock: number;
  image_url: string | null;
};

export type CheckoutLine = {
  productId: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  imageUrl: string | null;
};

export type BuildLinesResult =
  | { ok: true; lines: CheckoutLine[]; totalCents: number }
  | { ok: false; error: string };

export function buildCheckoutLines(
  requested: readonly CheckoutRequestItem[],
  products: readonly CheckoutProduct[],
): BuildLinesResult {
  const productsById = new Map(products.map((product) => [product.id, product]));

  // Si el mismo producto viene repetido, sumamos las cantidades.
  const quantities = new Map<string, number>();
  for (const item of requested) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }

  const lines: CheckoutLine[] = [];

  for (const [productId, quantity] of quantities) {
    const product = productsById.get(productId);

    if (!product) {
      return {
        ok: false,
        error: "Uno de los productos de tu carrito ya no está disponible. Elimínalo para continuar.",
      };
    }

    if (product.stock < quantity) {
      return {
        ok: false,
        error:
        product.stock === 0
          ? `"${product.name}" se agotó. Elimínalo de tu carrito para continuar.`
          : product.stock === 1
            ? `Solo queda 1 pieza de "${product.name}". Ajusta la cantidad para continuar.`
            : `Solo quedan ${product.stock} piezas de "${product.name}". Ajusta la cantidad para continuar.`,
      };
    }

    lines.push({
      productId: product.id,
      name: product.name,
      unitPriceCents: product.price_cents,
      quantity,
      imageUrl: product.image_url,
    });
  }

  const totalCents = lines.reduce((total, line) => total + line.unitPriceCents * line.quantity, 0);

  return { ok: true, lines, totalCents };
}