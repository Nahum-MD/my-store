import type { Metadata } from "next";

import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Panel de administración",
};

export default async function AdminPage() {
  const profile = await requireAdmin();

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold">Panel de administración</h1>
      <p className="mt-4 text-zinc-600">
        Hola, {profile.full_name ?? profile.email}. Aquí gestionaremos productos y pedidos en el
        paso 8.
      </p>
    </main>
  );
}