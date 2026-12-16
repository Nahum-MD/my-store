import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-6 py-24 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-3 font-serif text-5xl tracking-tight">Esta página no existe</h1>
      <p className="mt-4 max-w-md leading-relaxed text-stone-600">
        Puede que el producto ya no esté disponible o que el enlace tenga un error.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/productos" className="btn-primary">
          Ver productos
        </Link>
        <Link href="/" className="btn-secondary">
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}