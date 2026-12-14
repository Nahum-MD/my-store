import Link from "next/link";

import { REPO_URL, SHOP_LINKS } from "@/lib/navigation";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-stone-200 bg-paper-deep">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="font-serif text-2xl tracking-tight">
            Lumen<span className="text-accent">.</span>
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-600">
            Papelería para escribir, dibujar y organizarte. Una tienda de demostración construida
            con Next.js, Supabase y Stripe.
          </p>
        </div>

        <div>
          <h2 className="eyebrow">Tienda</h2>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm">
            {SHOP_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-stone-600 hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow">Proyecto</h2>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm">
            <li>
              <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-stone-600 hover:text-ink">
                Código en GitHub
              </a>
            </li>
            <li>
              <Link href="/pedidos" className="text-stone-600 hover:text-ink">
                Mis pedidos
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-200">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-6 py-5 text-xs text-stone-500">
          <p>© {year} Lumen · Proyecto de portafolio</p>
          <p>Pagos en modo de prueba con Stripe. No se realizan cobros reales.</p>
        </div>
      </div>
    </footer>
  );
}