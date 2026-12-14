import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatPrice } from "@/lib/format";
import { getProductBySlug } from "@/lib/products";

import { AddToCartButton } from "@/components/add-to-cart-button";

export async function generateMetadata(
  props: PageProps<"/productos/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Producto no encontrado" };
  }

  return { title: product.name, description: product.description };
}

export default async function ProductPage(props: PageProps<"/productos/[slug]">) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const soldOut = product.stock === 0;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <nav className="mb-8 text-sm text-stone-500">
        <Link href="/productos" className="hover:underline">
          Productos
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/productos?categoria=${product.category.slug}`}
          className="hover:underline"
        >
          {product.category.name}
        </Link>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-lg bg-stone-100">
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

        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <p className="text-2xl">{formatPrice(product.price_cents)}</p>
          <p
            className={
              soldOut ? "text-sm text-red-600" : "text-sm text-green-700"
            }
          >
            {soldOut ? "Agotado" : `Disponible: ${product.stock} piezas`}
          </p>
          <p className="leading-relaxed text-stone-600">{product.description}</p>

          <div className="mt-4">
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
        </div>
      </div>
    </main>
  );
}