import Link from "next/link";

import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  // Comodidad: un cliente ni siquiera ve el menú. Cada página y cada acción
  // vuelven a verificar, porque un layout no siempre se re-ejecuta al navegar.
  await requireAdmin();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <p className="text-sm font-semibold tracking-widest text-stone-500 uppercase">
          Panel de administración
        </p>
        <nav className="flex gap-5 text-sm">
          <Link href="/admin" className="hover:underline">
            Resumen
          </Link>
          <Link href="/admin/productos" className="hover:underline">
            Productos
          </Link>
          <Link href="/admin/pedidos" className="hover:underline">
            Pedidos
          </Link>
        </nav>
      </div>
      <div className="mt-8">{children}</div>
    </main>
  );
}