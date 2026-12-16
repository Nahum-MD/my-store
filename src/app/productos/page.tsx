import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CatalogFiltersForm } from "@/components/catalog-filters-form";
import { ProductCard } from "@/components/product-card";
import { ProductGridSkeleton } from "@/components/skeletons";
import { hasActiveFilters, parseCatalogFilters, type CatalogFilters } from "@/lib/catalog-filters";
import { getCategories, getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Productos",
};

type ProductResultsProps = {
  filters: CatalogFilters;
  categoryId: string | null;
  invalidCategory: boolean;
};

/** Parte lenta de la página: se envía después, dentro de <Suspense>. */
async function ProductResults({ filters, categoryId, invalidCategory }: ProductResultsProps) {
  // Si la URL trae una categoría que no existe, no hay resultados.
  const products = invalidCategory ? [] : await getProducts(filters, categoryId);
  const filtered = hasActiveFilters(filters);
  const countLabel = `${products.length} ${products.length === 1 ? "producto" : "productos"}`;

  return (
    <>
      <p className="mt-8 text-sm text-stone-500">
        {countLabel}
        {filters.q && <> para “{filters.q}”</>}
      </p>

      {products.length === 0 ? (
        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <p className="font-serif text-2xl">
            {filtered ? "No encontramos productos con esos filtros." : "Aún no hay productos."}
          </p>
          {filtered && (
            <Link href="/productos" className="btn-secondary">
              Ver todos los productos
            </Link>
          )}
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => (
            <li key={product.id}>
              <ProductCard product={product} eager={index < 4} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default async function ProductsPage(props: PageProps<"/productos">) {
  const searchParams = await props.searchParams;
  const filters = parseCatalogFilters(searchParams);

  // Las categorías son pocas y rápidas: las esperamos para pintar el título y los filtros.
  const categories = await getCategories();
  const category = filters.categoria
    ? (categories.find((c) => c.slug === filters.categoria) ?? null)
    : null;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="border-b border-stone-200 pb-8">
        <p className="eyebrow">{category ? "Categoría" : "Tienda"}</p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight md:text-5xl">
          {category ? category.name : "Productos"}
        </h1>
      </header>

      <div className="mt-8">
        <CatalogFiltersForm filters={filters} categories={categories} />
      </div>

      {/* key: al cambiar los filtros, se vuelve a mostrar el esqueleto mientras llegan los nuevos resultados. */}
      <Suspense key={JSON.stringify(filters)} fallback={<ProductGridSkeleton />}>
        <ProductResults
          filters={filters}
          categoryId={category?.id ?? null}
          invalidCategory={filters.categoria !== null && category === null}
        />
      </Suspense>
    </main>
  );
}