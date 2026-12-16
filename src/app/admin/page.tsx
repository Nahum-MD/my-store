import type { Metadata } from "next";
import Link from "next/link";

import { getAdminStats } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin · Resumen",
};

export default async function AdminHomePage() {
  const profile = await requireAdmin();
  const stats = await getAdminStats();

  const cards = [
    { label: "Productos activos", value: stats.activeProducts, href: "/admin/productos" },
    { label: "Productos agotados", value: stats.soldOutProducts, href: "/admin/productos" },
    { label: "Pedidos por enviar", value: stats.ordersToShip, href: "/admin/pedidos?estado=paid" },
  ];

  return (
    <div>
      <h1 className="font-serif text-4xl tracking-tight">Hola, {profile.full_name ?? "admin"}</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <li key={card.label}>
            <Link
              href={card.href}
              className="flex flex-col gap-1 rounded-lg border border-stone-200 p-6 hover:border-stone-900"
            >
              <span className="text-sm text-stone-500">{card.label}</span>
              <span className="font-serif text-4xl tracking-tight">{card.value}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}