import Link from "next/link";

import { CartLink } from "@/components/cart-link";
import { getCurrentProfile } from "@/lib/auth";

export async function SiteHeader() {
  const profile = await getCurrentProfile();

  return (
    <header className="border-b border-zinc-200">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="text-lg font-bold">
          Lumen Store
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/productos" className="hover:underline">
            Productos
          </Link>
          {profile?.role === "admin" && (
            <Link href="/admin" className="hover:underline">
              Admin
            </Link>
          )}
          {profile ? (
            <Link href="/cuenta" className="hover:underline">
              Mi cuenta
            </Link>
          ) : (
            <Link href="/login" className="hover:underline">
              Entrar
            </Link>
          )}
          <CartLink />
        </nav>
      </div>
    </header>
  );
}