import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { ProductForm } from "@/components/admin/product-form";
import { updateProduct } from "@/lib/admin/actions";
import { getAdminProduct } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/products";

export const metadata: Metadata = {
  title: "Admin · Editar producto",
};

export default async function EditProductPage(props: PageProps<"/admin/productos/[id]">) {
  await requireAdmin();

  const { id } = await props.params;
  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  const [product, categories] = await Promise.all([getAdminProduct(id), getCategories()]);
  if (!product) {
    notFound();
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-4xl tracking-tight">Editar producto</h1>
        {product.is_active && (
          <Link href={`/productos/${product.slug}`} className="text-sm underline">
            Ver en la tienda
          </Link>
        )}
      </div>
      <ProductForm
        // bind fija el id: la acción recibe (productId, estadoPrevio, formData).
        action={updateProduct.bind(null, product.id)}
        categories={categories}
        initialValues={{
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: (product.price_cents / 100).toFixed(2),
          stock: String(product.stock),
          categoryId: product.category_id,
          imageUrl: product.image_url ?? "",
          isActive: product.is_active,
        }}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}