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
      <h1 className="font-serif text-4xl tracking-tight">Mi cuenta</h1>

      <dl className="mt-8 divide-y divide-stone-200 border-y border-stone-200 text-sm">
        <div className="flex justify-between py-3">
          <dt className="text-stone-500">Nombre</dt>
          <dd>{profile.full_name ?? "—"}</dd>
        </div>
        <div className="flex justify-between py-3">
          <dt className="text-stone-500">Correo</dt>
          <dd className="min-w-0 text-right wrap-anywhere">{profile.email ?? "—"}</dd>
        </div>
        <div className="flex justify-between py-3">
          <dt className="text-stone-500">Tipo de cuenta</dt>
          <dd>{profile.role === "admin" ? "Administrador" : "Cliente"}</dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/pedidos"
          className="btn-primary"
        >
          Mis pedidos
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="btn-secondary"
          >
            Cerrar sesión
          </button>
        </form>
      </div>
    </main>
  );
}