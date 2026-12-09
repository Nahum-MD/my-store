import Link from "next/link";

import { CartLink } from "@/components/cart-link";

export function SiteHeader() {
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
          <CartLink />
        </nav>
      </div>
    </header>
  );
}