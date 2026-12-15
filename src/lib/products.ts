import "server-only";

import { cache } from "react";

import { escapeLike, type CatalogFilters } from "@/lib/catalog-filters";
import { createClient } from "@/lib/supabase/server";

// Columnas de las tarjetas de producto. "as const" conserva el texto exacto,
// y Supabase lo usa para deducir el tipo de cada fila.
const PRODUCT_LIST_COLUMNS =
  "id, name, slug, price_cents, stock, image_url, category:categories(name, slug)" as const;

export async function getCategories() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`No se pudieron cargar las categorías: ${error.message}`);
  }

  return data;
}

export async function getProducts(filters: CatalogFilters, categoryId: string | null) {
  const supabase = await createClient();

  let query = supabase.from("products").select(PRODUCT_LIST_COLUMNS).eq("is_active", true);

  if (filters.q) {
    query = query.ilike("name", `%${escapeLike(filters.q)}%`);
  }
  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }
  if (filters.minCents !== null) {
    query = query.gte("price_cents", filters.minCents);
  }
  if (filters.maxCents !== null) {
    query = query.lte("price_cents", filters.maxCents);
  }
  if (filters.soloDisponibles) {
    query = query.gt("stock", 0);
  }

  switch (filters.orden) {
    case "precio-asc":
      query = query.order("price_cents", { ascending: true }).order("name");
      break;
    case "precio-desc":
      query = query.order("price_cents", { ascending: false }).order("name");
      break;
    case "nuevos":
      query = query.order("created_at", { ascending: false }).order("name");
      break;
    case "nombre":
      query = query.order("name", { ascending: true });
      break;
    default:
      throw new Error(`Orden no soportado: ${filters.orden satisfies never}`);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`No se pudieron cargar los productos: ${error.message}`);
  }

  return data;
}

/** Productos recientes y disponibles, para la página de inicio. */
export async function getFeaturedProducts(limit = 4) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_LIST_COLUMNS)
    .eq("is_active", true)
    .gt("stock", 0)
    .order("created_at", { ascending: false })
    .order("name")
    .limit(limit);

  if (error) {
    throw new Error(`No se pudieron cargar los destacados: ${error.message}`);
  }

  return data;
}

/** Otros productos de la misma categoría, para el detalle. */
export async function getRelatedProducts(categoryId: string, excludeProductId: string, limit = 4) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_LIST_COLUMNS)
    .eq("is_active", true)
    .eq("category_id", categoryId)
    .neq("id", excludeProductId)
    .order("name")
    .limit(limit);

  if (error) {
    throw new Error(`No se pudieron cargar los relacionados: ${error.message}`);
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
      "id, name, slug, description, price_cents, stock, image_url, category_id, category:categories(name, slug)",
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
export type Category = Awaited<ReturnType<typeof getCategories>>[number];
export type ProductListItem = Awaited<ReturnType<typeof getProducts>>[number];
export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;