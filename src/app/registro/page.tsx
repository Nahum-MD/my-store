import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SignupForm } from "@/components/auth/signup-form";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/redirect";

export const metadata: Metadata = {
  title: "Crear cuenta",
};

export default async function SignupPage(props: PageProps<"/registro">) {
  const { next } = await props.searchParams;
  const nextPath = safeRedirectPath(next);

  if (await getCurrentUser()) {
    redirect(nextPath);
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-serif text-4xl tracking-tight">Crear cuenta</h1>
      <SignupForm next={nextPath} />
      <p className="mt-6 text-sm text-stone-600">
        ¿Ya tienes cuenta?{" "}
        <Link
          href={`/login?next=${encodeURIComponent(nextPath)}`}
          className="font-medium underline"
        >
          Inicia sesión
        </Link>
      </p>
    </main>
  );
}