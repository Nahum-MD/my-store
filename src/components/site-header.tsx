import Link from "next/link";

import { CartLink } from "@/components/cart-link";
import { MobileMenu } from "@/components/mobile-menu";
import { getCurrentProfile } from "@/lib/auth";
import { SHOP_LINKS, type NavLink } from "@/lib/navigation";

const navLinkClass = "text-stone-600 transition-colors hover:text-ink";

export async function SiteHeader() {
  const profile = await getCurrentProfile();
  const isAdmin = profile?.role === "admin";
  const accountLink: NavLink = profile
    ? { href: "/cuenta", label: "Mi cuenta" }
    : { href: "/login", label: "Entrar" };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-paper/90 backdrop-blur">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-6">
        {/* Izquierda: navegación de tienda (escritorio) o menú (móvil) */}
        <div className="flex items-center">
          <nav aria-label="Tienda" className="hidden items-center gap-7 text-sm md:flex">
            {SHOP_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={navLinkClass}>
                {link.label}
              </Link>
            ))}
          </nav>
          <MobileMenu links={SHOP_LINKS} accountLink={accountLink} isAdmin={isAdmin} />
        </div>

        {/* Centro: logo */}
        <Link
          href="/"
          aria-label="Lumen, ir al inicio"
          className="justify-self-center font-serif text-2xl tracking-tight"
        >
          Lumen<span className="text-accent">.</span>
        </Link>

        {/* Derecha: cuenta y carrito */}
        <nav aria-label="Cuenta" className="flex items-center justify-end gap-6 text-sm">
          {isAdmin && (
            <Link href="/admin" className={`hidden md:inline ${navLinkClass}`}>
              Admin
            </Link>
          )}
          <Link href={accountLink.href} className={`hidden md:inline ${navLinkClass}`}>
            {accountLink.label}
          </Link>
          <CartLink />
        </nav>
      </div>
    </header>
  );
}