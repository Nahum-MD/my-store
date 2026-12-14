import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/lib/format";
import type { ProductListItem } from "@/lib/products";

type ProductCardProps = {
  product: ProductListItem;
  /** true para las tarjetas visibles al cargar la página (primera fila). */
  eager?: boolean;
};

export function ProductCard({ product, eager = false }: ProductCardProps) {
  const soldOut = product.stock === 0;

  return (
    <Link href={`/productos/${product.slug}`} className="group flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-stone-100">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : null}
        {soldOut && (
          <span className="absolute top-2 left-2 rounded bg-stone-900 px-2 py-1 text-xs font-medium text-white">
            Agotado
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xs text-stone-500">{product.category.name}</p>
        <h3 className="font-medium group-hover:underline">{product.name}</h3>
        <p className="text-sm text-stone-700">{formatPrice(product.price_cents)}</p>
      </div>
    </Link>
  );
}