import { z } from "zod";

export const MAX_QUANTITY_PER_ITEM = 10;

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  priceCents: z.number().int().nonnegative(),
  imageUrl: z.string().nullable(),
  maxQuantity: z.number().int().positive(),
  quantity: z.number().int().positive(),
});

export type CartItem = z.infer<typeof cartItemSchema>;

/** Lo que necesita el carrito para agregar un producto. */
export type ProductForCart = Omit<CartItem, "quantity" | "maxQuantity"> & {
  stock: number;
};

const storedCartSchema = z.array(cartItemSchema);

export function maxQuantityFor(stock: number): number {
  return Math.max(0, Math.min(stock, MAX_QUANTITY_PER_ITEM));
}

function clampQuantity(quantity: number, max: number): number {
  return Math.max(1, Math.min(Math.floor(quantity), max));
}

export function addItem(
  items: readonly CartItem[],
  product: ProductForCart,
  quantity = 1,
): CartItem[] {
  const { stock, ...details } = product;
  const maxQuantity = maxQuantityFor(stock);

  if (maxQuantity === 0) {
    return [...items];
  }

  const existing = items.find((item) => item.productId === product.productId);

  if (!existing) {
    return [...items, { ...details, maxQuantity, quantity: clampQuantity(quantity, maxQuantity) }];
  }

  return items.map((item) =>
    item.productId === product.productId
      ? {
          ...item,
          ...details,
          maxQuantity,
          quantity: clampQuantity(item.quantity + quantity, maxQuantity),
        }
      : item,
  );
}

/** Cambia la cantidad. Si es menor a 1, elimina el producto. */
export function updateQuantity(
  items: readonly CartItem[],
  productId: string,
  quantity: number,
): CartItem[] {
  if (quantity < 1) {
    return removeItem(items, productId);
  }

  return items.map((item) =>
    item.productId === productId
      ? { ...item, quantity: clampQuantity(quantity, item.maxQuantity) }
      : item,
  );
}

export function removeItem(items: readonly CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.productId !== productId);
}

export function getCartCount(items: readonly CartItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function getCartSubtotalCents(items: readonly CartItem[]): number {
  return items.reduce((total, item) => total + item.priceCents * item.quantity, 0);
}

/** Lee el carrito guardado. Si está vacío, corrupto o con otra forma, devuelve []. */
export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return [];
  }

  const result = storedCartSchema.safeParse(json);
  if (!result.success) return [];

  return result.data.map((item) => ({
    ...item,
    quantity: clampQuantity(item.quantity, item.maxQuantity),
  }));
}