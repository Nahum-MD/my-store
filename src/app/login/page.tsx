import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/redirect";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

export default async function LoginPage(props: PageProps<"/login">) {
  const { next } = await props.searchParams;
  const nextPath = safeRedirectPath(next);

  // Si ya tiene sesión, no tiene sentido mostrar el formulario.
  if (await getCurrentUser()) {
    redirect(nextPath);
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-serif text-4xl tracking-tight">Iniciar sesión</h1>
      <LoginForm next={nextPath} />
      <p className="mt-6 text-sm text-stone-600">
        ¿No tienes cuenta?{" "}
        <Link
          href={`/registro?next=${encodeURIComponent(nextPath)}`}
          className="font-medium underline"
        >
          Crea una
        </Link>
      </p>
    </main>
  );
}