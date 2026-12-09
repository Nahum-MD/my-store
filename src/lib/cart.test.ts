import { describe, expect, it } from "vitest";

import {
  addItem,
  getCartCount,
  getCartSubtotalCents,
  MAX_QUANTITY_PER_ITEM,
  parseStoredCart,
  removeItem,
  updateQuantity,
  type CartItem,
  type ProductForCart,
} from "@/lib/cart";

const cuaderno: ProductForCart = {
  productId: "p1",
  slug: "cuaderno",
  name: "Cuaderno",
  priceCents: 4500,
  imageUrl: null,
  stock: 50,
};

const plumas: ProductForCart = {
  productId: "p2",
  slug: "plumas",
  name: "Plumas",
  priceCents: 12900,
  imageUrl: null,
  stock: 3,
};

describe("addItem", () => {
  it("agrega un producto nuevo con cantidad 1", () => {
    const items = addItem([], cuaderno);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ productId: "p1", quantity: 1, maxQuantity: 10 });
  });

  it("suma la cantidad si el producto ya está en el carrito", () => {
    const items = addItem(addItem([], cuaderno), cuaderno, 2);
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(3);
  });

  it("no supera las existencias", () => {
    const items = addItem([], plumas, 5);
    expect(items[0].quantity).toBe(3);
  });

  it("no supera el máximo por producto", () => {
    const items = addItem([], cuaderno, 50);
    expect(items[0].quantity).toBe(MAX_QUANTITY_PER_ITEM);
  });

  it("ignora productos agotados", () => {
    expect(addItem([], { ...cuaderno, stock: 0 })).toEqual([]);
  });

  it("no modifica el arreglo original", () => {
    const original: CartItem[] = [];
    addItem(original, cuaderno);
    expect(original).toHaveLength(0);
  });
});

describe("updateQuantity", () => {
  it("cambia la cantidad respetando el máximo", () => {
    const items = updateQuantity(addItem([], plumas), "p2", 99);
    expect(items[0].quantity).toBe(3);
  });

  it("elimina el producto si la cantidad es menor a 1", () => {
    expect(updateQuantity(addItem([], plumas), "p2", 0)).toEqual([]);
  });
});

describe("removeItem", () => {
  it("elimina solo el producto indicado", () => {
    const items = removeItem(addItem(addItem([], cuaderno), plumas), "p1");
    expect(items.map((item) => item.productId)).toEqual(["p2"]);
  });
});

describe("totales", () => {
  it("calcula el número de artículos y el subtotal", () => {
    const items = addItem(addItem([], cuaderno, 2), plumas);
    expect(getCartCount(items)).toBe(3);
    expect(getCartSubtotalCents(items)).toBe(4500 * 2 + 12900);
  });
});

describe("parseStoredCart", () => {
  it("devuelve [] si no hay nada guardado", () => {
    expect(parseStoredCart(null)).toEqual([]);
  });

  it("devuelve [] si el JSON está corrupto", () => {
    expect(parseStoredCart("{no es json")).toEqual([]);
  });

  it("devuelve [] si la forma no es válida", () => {
    expect(parseStoredCart(JSON.stringify([{ foo: 1 }]))).toEqual([]);
  });

  it("recupera un carrito válido", () => {
    const items = addItem([], cuaderno, 2);
    expect(parseStoredCart(JSON.stringify(items))).toEqual(items);
  });
});