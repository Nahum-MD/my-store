import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-24">
      <p className="text-sm font-medium tracking-widest text-stone-500 uppercase">
        Papelería y artículos de escritorio
      </p>
      <h1 className="max-w-2xl text-5xl font-bold tracking-tight">
        Todo lo que necesitas para escribir, dibujar y organizarte.
      </h1>
      <p className="max-w-xl text-stone-600">
        Cuadernos, plumas, material de arte y accesorios de escritorio.
      </p>
      <Link
        href="/productos"
        className="rounded-md bg-stone-900 px-5 py-3 text-sm font-medium text-white hover:bg-stone-700"
      >
        Ver catálogo
      </Link>
    </main>
  );
}