import type { Metadata } from "next";

import { ProductForm } from "@/components/admin/product-form";
import { createProduct } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/products";
import { EMPTY_PRODUCT_FORM } from "@/lib/validation/product";

export const metadata: Metadata = {
  title: "Admin · Nuevo producto",
};

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await getCategories();

  return (
    <div>
      <h1 className="mb-8 font-serif text-4xl tracking-tight">Nuevo producto</h1>
      <ProductForm
        action={createProduct}
        categories={categories}
        initialValues={EMPTY_PRODUCT_FORM}
        submitLabel="Crear producto"
      />
    </div>
  );
}