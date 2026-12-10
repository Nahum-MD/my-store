import { describe, expect, it } from "vitest";

import {
  productFormSchema,
  readProductForm,
  type ProductFormValues,
} from "@/lib/validation/product";

function validInput(overrides: Partial<ProductFormValues> = {}): ProductFormValues {
  return {
    name: "Marcatextos pastel",
    slug: "marcatextos-pastel",
    description: "Seis colores.",
    price: "89.50",
    stock: "40",
    categoryId: "11111111-1111-4111-8111-111111111111",
    imageUrl: "",
    isActive: true,
    ...overrides,
  };
}

describe("productFormSchema", () => {
  it("acepta datos válidos y convierte precio, existencias e imagen", () => {
    const result = productFormSchema.safeParse(validInput());
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.price).toBe(8950);
      expect(result.data.stock).toBe(40);
      expect(result.data.imageUrl).toBeNull();
    }
  });

  it("rechaza precios menores a $10", () => {
    expect(productFormSchema.safeParse(validInput({ price: "9.99" })).success).toBe(false);
  });

  it("rechaza slugs con mayúsculas o espacios", () => {
    expect(productFormSchema.safeParse(validInput({ slug: "Marcatextos Pastel" })).success).toBe(
      false,
    );
  });

  it("rechaza existencias negativas o con decimales", () => {
    expect(productFormSchema.safeParse(validInput({ stock: "-1" })).success).toBe(false);
    expect(productFormSchema.safeParse(validInput({ stock: "1.5" })).success).toBe(false);
  });

  it("solo acepta imágenes https de dominios autorizados", () => {
    const ok = validInput({ imageUrl: "https://placehold.co/800x800/png?text=Hola" });
    expect(productFormSchema.safeParse(ok).success).toBe(true);
    expect(
      productFormSchema.safeParse(validInput({ imageUrl: "https://ejemplo.com/a.png" })).success,
    ).toBe(false);
    expect(
      productFormSchema.safeParse(validInput({ imageUrl: "http://placehold.co/a.png" })).success,
    ).toBe(false);
  });
});

describe("readProductForm", () => {
  it("interpreta el checkbox sin marcar como false", () => {
    const formData = new FormData();
    formData.set("name", "Prueba");
    expect(readProductForm(formData)).toMatchObject({ name: "Prueba", isActive: false });
  });
});