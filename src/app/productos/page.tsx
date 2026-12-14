import type { Metadata } from "next";
import Link from "next/link";

import { CatalogFiltersForm } from "@/components/catalog-filters-form";
import { ProductCard } from "@/components/product-card";
import { hasActiveFilters, parseCatalogFilters } from "@/lib/catalog-filters";
import { getCategories, getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Productos",
};

export default async function ProductsPage(props: PageProps<"/productos">) {
  const searchParams = await props.searchParams;
  const filters = parseCatalogFilters(searchParams);

  const categories = await getCategories();
  const category = filters.categoria
    ? (categories.find((c) => c.slug === filters.categoria) ?? null)
    : null;

  // Si la URL trae una categoría que no existe, no hay resultados.
  const products =
    filters.categoria && !category
      ? []
      : await getProducts(filters, category?.id ?? null);

  const filtered = hasActiveFilters(filters);
  const countLabel = `${products.length} ${products.length === 1 ? "producto" : "productos"}`;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold">{category ? category.name : "Productos"}</h1>
      <p className="mt-2 text-sm text-stone-500">
        {countLabel}
        {filters.q && <> para “{filters.q}”</>}
      </p>

      <div className="mt-8">
        <CatalogFiltersForm filters={filters} categories={categories} />
      </div>

      {products.length === 0 ? (
        <div className="mt-12 flex flex-col items-start gap-4">
          <p className="text-stone-600">
            {filtered
              ? "No encontramos productos con esos filtros."
              : "Aún no hay productos."}
          </p>
          {filtered && (
            <Link href="/productos" className="text-sm font-medium underline">
              Ver todos los productos
            </Link>
          )}
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => (
            <li key={product.id}>
              <ProductCard product={product} eager={index < 4} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}