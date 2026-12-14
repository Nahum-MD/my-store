import { z } from "zod";

import { parsePesosToCents } from "@/lib/catalog-filters";

// Debe coincidir con images.remotePatterns de next.config.ts.
export const ALLOWED_IMAGE_HOSTS = ["placehold.co", "ezfhuveojmrzngzyaqvf.supabase.co"] as const;

export const PRODUCT_FIELDS = [
  "name",
  "slug",
  "description",
  "price",
  "stock",
  "categoryId",
  "imageUrl",
  "isActive",
] as const;

export type ProductField = (typeof PRODUCT_FIELDS)[number];

/** Valores del formulario tal como los escribe el admin (texto). */
export type ProductFormValues = {
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: string;
  categoryId: string;
  imageUrl: string;
  isActive: boolean;
};

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  name: "",
  slug: "",
  description: "",
  price: "",
  stock: "0",
  categoryId: "",
  imageUrl: "",
  isActive: true,
};

const MIN_PRICE_CENTS = 1000; // $10.00 MXN: mínimo que Stripe acepta cobrar
const MAX_PRICE_CENTS = 100_000_000; // $1,000,000.00
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isAllowedImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (ALLOWED_IMAGE_HOSTS as readonly string[]).includes(url.hostname)
    );
  } catch {
    return false;
  }
}

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Escribe el nombre (mínimo 2 caracteres).")
    .max(120, "Máximo 120 caracteres."),
  slug: z
    .string()
    .trim()
    .max(120, "Máximo 120 caracteres.")
    .regex(SLUG_PATTERN, "Usa solo minúsculas, números y guiones (ej. cuaderno-a5)."),
  description: z.string().trim().max(2000, "Máximo 2000 caracteres."),
  // Entra como texto en pesos ("89.50") y sale como centavos (8950).
  price: z
    .string()
    .trim()
    .transform((value, ctx) => {
      const cents = parsePesosToCents(value);
      if (cents === null || cents < MIN_PRICE_CENTS || cents > MAX_PRICE_CENTS) {
        ctx.addIssue({
          code: "custom",
          message: "Escribe un precio entre $10.00 y $1,000,000.00.",
        });
        return z.NEVER;
      }
      return cents;
    }),
  stock: z
    .string()
    .trim()
    .regex(/^\d+$/, "Escribe un número entero (0 o más).")
    .transform(Number)
    .refine((value) => value <= 100_000, "Máximo 100,000 piezas."),
  categoryId: z.uuid("Elige una categoría."),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || isAllowedImageUrl(value),
      `Usa una URL https de: ${ALLOWED_IMAGE_HOSTS.join(", ")}.`,
    )
    .transform((value) => (value === "" ? null : value)),
  isActive: z.boolean(),
});

export type ProductFormOutput = z.output<typeof productFormSchema>;

export function readProductForm(formData: FormData): ProductFormValues {
  const get = (key: ProductField) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  return {
    name: get("name"),
    slug: get("slug"),
    description: get("description"),
    price: get("price"),
    stock: get("stock"),
    categoryId: get("categoryId"),
    imageUrl: get("imageUrl"),
    // Un checkbox sin marcar no se envía; marcado envía "on".
    isActive: formData.get("isActive") === "on",
  };
}