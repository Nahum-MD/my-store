import type { Metadata } from "next";

import { requireProfile } from "@/lib/auth";
import { signOut } from "@/lib/auth-actions";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mi cuenta",
};

export default async function AccountPage() {
  const profile = await requireProfile("/cuenta");

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-bold">Mi cuenta</h1>

      <dl className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200 text-sm">
        <div className="flex justify-between py-3">
          <dt className="text-zinc-500">Nombre</dt>
          <dd>{profile.full_name ?? "—"}</dd>
        </div>
        <div className="flex justify-between py-3">
          <dt className="text-zinc-500">Correo</dt>
          <dd>{profile.email ?? "—"}</dd>
        </div>
        <div className="flex justify-between py-3">
          <dt className="text-zinc-500">Tipo de cuenta</dt>
          <dd>{profile.role === "admin" ? "Administrador" : "Cliente"}</dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/pedidos"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
        >
          Mis pedidos
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50"
          >
            Cerrar sesión
          </button>
        </form>
      </div>
    </main>
  );
}