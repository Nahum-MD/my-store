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
    <Link href={`/productos/${product.slug}`} className="group flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden rounded-sm bg-paper-deep">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : null}
        {soldOut && (
          <span className="absolute top-3 left-3 rounded-sm bg-paper px-2 py-1 text-[11px] font-medium tracking-[0.12em] text-stone-700 uppercase">
            Agotado
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <p className="eyebrow text-[11px]">{product.category.name}</p>
        <h3 className="font-serif text-lg leading-snug transition-colors group-hover:text-accent">
          {product.name}
        </h3>
        <p className="text-sm text-stone-600">{formatPrice(product.price_cents)}</p>
      </div>
    </Link>
  );
}