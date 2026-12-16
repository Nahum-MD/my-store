import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { RelatedProducts } from "@/components/related-products";
import { ProductGridSkeleton } from "@/components/skeletons";
import { formatPrice } from "@/lib/format";
import { getProductBySlug } from "@/lib/products";

export async function generateMetadata(
  props: PageProps<"/productos/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Producto no encontrado" };
  }

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.image_url
        ? [{ url: product.image_url, width: 1200, height: 1200, alt: product.name }]
        : undefined,
    },
  };
}

function availabilityLabel(stock: number): string {
  if (stock === 0) return "Agotado";
  if (stock <= 5) return `Últimas ${stock} piezas`;
  return "En existencia";
}

export default async function ProductPage(props: PageProps<"/productos/[slug]">) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }


  const details = [
    { label: "Categoría", value: product.category.name },
    { label: "Disponibilidad", value: availabilityLabel(product.stock) },
    { label: "Pago", value: "Seguro con Stripe" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <nav aria-label="Ruta de navegación" className="mb-8 text-xs tracking-[0.14em] text-stone-500 uppercase">
        <Link href="/productos" className="hover:text-ink">
          Productos
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/productos?categoria=${product.category.slug}`} className="hover:text-ink">
          {product.category.name}
        </Link>
      </nav>

      <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
        <div className="relative aspect-square overflow-hidden rounded-sm bg-paper-deep">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          ) : null}
        </div>

        <div className="flex flex-col md:py-4">
          {/* Etiqueta sobre el título, al estilo de las fichas de Appointed */}
          <p className="eyebrow">{product.category.name}</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
            {product.name}
          </h1>
          <p className="mt-4 text-xl">{formatPrice(product.price_cents)}</p>

          {product.description && (
            <p className="mt-6 leading-relaxed text-stone-600">{product.description}</p>
          )}

          <div className="mt-8">
            <AddToCartButton
              product={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                priceCents: product.price_cents,
                imageUrl: product.image_url,
                stock: product.stock,
              }}
            />
          </div>

          <section aria-labelledby="detalles" className="mt-10 border-t border-stone-200 pt-6">
            <h2 id="detalles" className="eyebrow">
              Detalles
            </h2>
            <dl className="mt-4 divide-y divide-stone-200 text-sm">
              {details.map((detail) => (
                <div key={detail.label} className="flex justify-between gap-4 py-3">
                  <dt className="text-stone-500">{detail.label}</dt>
                  <dd>{detail.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <section className="mt-24 border-t border-stone-200 pt-16">
        <p className="eyebrow">De la misma categoría</p>
        <h2 className="mt-2 font-serif text-3xl">También te puede gustar</h2>
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <RelatedProducts categoryId={product.category_id} productId={product.id} />
        </Suspense>
      </section>
    </main>
  );
}