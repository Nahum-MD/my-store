import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

export async function getProducts() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, price_cents, stock, image_url, category:categories(name, slug)")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`No se pudieron cargar los productos: ${error.message}`);
  }

  return data;
}

// cache(): si generateMetadata y la página piden el mismo slug
// en la misma petición, solo se consulta una vez a Supabase.
export const getProductBySlug = cache(async (slug: string) => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, price_cents, stock, image_url, category:categories(name, slug)",
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo cargar el producto: ${error.message}`);
  }

  return data; // null si no existe
});

// Tipos derivados de las consultas: si cambias el select, se actualizan solos.
export type ProductListItem = Awaited<ReturnType<typeof getProducts>>[number];
export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;