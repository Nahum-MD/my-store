import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";

import { toggleProductActive } from "@/lib/admin/actions";
import { getAdminProducts } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin · Productos",
};

export default async function AdminProductsPage(props: PageProps<"/admin/productos">) {
  await requireAdmin();

  const { q } = await props.searchParams;
  const search = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const products = await getAdminProducts(search);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Productos</h1>
        <Link
          href="/admin/productos/nuevo"
          className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
        >
          Nuevo producto
        </Link>
      </div>

      <Form action="/admin/productos" className="mt-6 flex gap-3">
        <input
          type="search"
          name="q"
          defaultValue={search}
          placeholder="Buscar por nombre…"
          className="w-full max-w-sm rounded-md border border-stone-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-50"
        >
          Buscar
        </button>
      </Form>

      <p className="mt-4 text-sm text-stone-500">{products.length} productos</p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-stone-200 text-left text-stone-500">
            <tr>
              <th className="py-3 font-medium">Producto</th>
              <th className="py-3 font-medium">Categoría</th>
              <th className="py-3 text-right font-medium">Precio</th>
              <th className="py-3 text-right font-medium">Existencias</th>
              <th className="py-3 font-medium">Estado</th>
              <th className="py-3 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {products.map((product) => (
              <tr key={product.id} className={product.is_active ? "" : "text-stone-400"}>
                <td className="py-3">
                  <Link href={`/admin/productos/${product.id}`} className="font-medium hover:underline">
                    {product.name}
                  </Link>
                  <p className="text-xs text-stone-400">{product.slug}</p>
                </td>
                <td className="py-3">{product.category.name}</td>
                <td className="py-3 text-right">{formatPrice(product.price_cents)}</td>
                <td className={`py-3 text-right ${product.stock === 0 ? "font-medium text-red-600" : ""}`}>
                  {product.stock}
                </td>
                <td className="py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      product.is_active ? "bg-green-50 text-green-700" : "bg-stone-100 text-stone-500"
                    }`}
                  >
                    {product.is_active ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="py-3">
                  <div className="flex justify-end gap-3">
                    <Link href={`/admin/productos/${product.id}`} className="underline">
                      Editar
                    </Link>
                    <form action={toggleProductActive.bind(null, product.id, !product.is_active)}>
                      <button type="submit" className="underline">
                        {product.is_active ? "Desactivar" : "Activar"}
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}