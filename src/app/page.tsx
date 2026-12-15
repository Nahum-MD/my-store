import Image from "next/image";
import Link from "next/link";

import heroImage from "@/assets/hero.webp";
import { ProductCard } from "@/components/product-card";
import { getCategories, getFeaturedProducts } from "@/lib/products";

const BENEFITS = [
  {
    title: "Pago seguro",
    text: "Los cobros los procesa Stripe. En esta tienda de demostración, en modo de prueba.",
  },
  {
    title: "Tu carrito te espera",
    text: "Lo que agregues se guarda aunque cierres la pestaña o vuelvas otro día.",
  },
  {
    title: "Pocos y bien elegidos",
    text: "Un catálogo corto de piezas para usar todos los días, no para acumular.",
  },
];

export default async function HomePage() {
  // Dos consultas independientes: se ejecutan en paralelo.
  const [featured, categories] = await Promise.all([getFeaturedProducts(4), getCategories()]);

  return (
    <main>
      {/* ---------- Portada ---------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 md:grid-cols-2 md:py-20">
        <div className="flex flex-col items-start gap-6">
          <p className="eyebrow">Papelería y artículos de escritorio</p>
          <h1 className="font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
            Todo lo que necesitas para escribir, dibujar y organizarte.
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-stone-600">
            Cuadernos, plumas, material de arte y accesorios de escritorio.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/productos" className="btn-primary">
              Ver catálogo
            </Link>
            <Link href="#categorias" className="btn-secondary">
              Explorar categorías
            </Link>
          </div>
        </div>

        <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-paper-deep md:aspect-square">
          <Image
            src={heroImage}
            alt="Escritorio con cuadernos, plumas y material de papelería"
            fill
            placeholder="blur"
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* ---------- Categorías ---------- */}
      <section id="categorias" className="scroll-mt-24 border-y border-stone-200 bg-paper-deep">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="eyebrow">Compra por categoría</p>
          <h2 className="mt-2 font-serif text-3xl md:text-4xl">Encuentra lo que buscas</h2>

          <ul className="mt-10 grid gap-px overflow-hidden rounded-sm border border-stone-200 bg-stone-200 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/productos?categoria=${category.slug}`}
                  className="group flex h-full min-h-36 flex-col justify-between gap-8 bg-paper p-6 transition-colors hover:bg-white"
                >
                  <span className="font-serif text-xl">{category.name}</span>
                  <span className="text-xs tracking-[0.14em] text-stone-500 uppercase transition-colors group-hover:text-accent">
                    Ver productos →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Novedades ---------- */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Recién llegados</p>
              <h2 className="mt-2 font-serif text-3xl md:text-4xl">Novedades</h2>
            </div>
            <Link href="/productos?orden=nuevos" className="link-underline text-sm">
              Ver todo
            </Link>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---------- Beneficios ---------- */}
      <section className="border-t border-stone-200">
        <ul className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-3">
          {BENEFITS.map((benefit) => (
            <li key={benefit.title}>
              <h3 className="font-serif text-xl">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{benefit.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}