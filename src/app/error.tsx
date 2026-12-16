"use client";

import Link from "next/link";
import { useEffect } from "react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/** Se muestra si una página falla al renderizar (por ejemplo, si Supabase no responde). */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-6 py-24 text-center">
      <p className="eyebrow">Algo salió mal</p>
      <h1 className="mt-3 font-serif text-5xl tracking-tight">No pudimos cargar esta página</h1>
      <p className="mt-4 max-w-md leading-relaxed text-stone-600">
        Intenta de nuevo en unos segundos. Si el problema continúa, vuelve al inicio.
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-xs text-stone-400">Código: {error.digest}</p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => reset()} className="btn-primary">
          Intentar de nuevo
        </button>
        <Link href="/" className="btn-secondary">
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}