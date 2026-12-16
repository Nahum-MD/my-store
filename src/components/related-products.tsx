import { ProductCard } from "@/components/product-card";
import { getRelatedProducts } from "@/lib/products";

type RelatedProductsProps = {
  categoryId: string;
  productId: string;
};

export async function RelatedProducts({ categoryId, productId }: RelatedProductsProps) {
  const related = await getRelatedProducts(categoryId, productId);

  if (related.length === 0) {
    return null;
  }

  return (
    <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {related.map((item) => (
        <li key={item.id}>
          <ProductCard product={item} />
        </li>
      ))}
    </ul>
  );
}