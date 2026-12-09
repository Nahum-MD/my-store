import "server-only";

import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

/** Usuario de la sesión actual, o null. Se consulta una vez por petición. */
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data) return null;

  return {
    id: data.claims.sub,
    email: data.claims.email ?? null,
  };
});

/** Perfil (nombre y rol) del usuario actual, o null si no hay sesión. */
export const getCurrentProfile = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo cargar el perfil: ${error.message}`);
  }

  return data ? { ...data, email: user.email } : null;
});

export type CurrentProfile = NonNullable<Awaited<ReturnType<typeof getCurrentProfile>>>;

/** Exige sesión; si no hay, manda a /login y regresa a `next` después. */
export async function requireProfile(next: string): Promise<CurrentProfile> {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }
  return profile;
}

/** Exige rol admin. A un cliente le responde 404 para no revelar que la ruta existe. */
export async function requireAdmin(): Promise<CurrentProfile> {
  const profile = await requireProfile("/admin");
  if (profile.role !== "admin") {
    notFound();
  }
  return profile;
}