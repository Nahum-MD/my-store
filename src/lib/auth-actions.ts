"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ZodError } from "zod";

import { safeRedirectPath } from "@/lib/redirect";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, signupSchema } from "@/lib/validation/auth";

const AUTH_FIELDS = ["fullName", "email", "password"] as const;
type AuthField = (typeof AUTH_FIELDS)[number];

function isAuthField(value: unknown): value is AuthField {
  return typeof value === "string" && (AUTH_FIELDS as readonly string[]).includes(value);
}

export type AuthFormState = {
  error: string | null;
  message?: string;
  fieldErrors?: Partial<Record<AuthField, string>>;
  values?: { fullName?: string; email?: string };
};

function getString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** Convierte los errores de zod en { campo: "primer mensaje" }. */
function firstFieldErrors(error: ZodError): Partial<Record<AuthField, string>> {
  const result: Partial<Record<AuthField, string>> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (isAuthField(field) && !result[field]) {
      result[field] = issue.message;
    }
  }

  return result;
}

export async function signIn(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const input = {
    email: getString(formData, "email"),
    password: getString(formData, "password"),
  };
  const next = safeRedirectPath(formData.get("next"));

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: "Revisa los campos marcados.",
      fieldErrors: firstFieldErrors(parsed.error),
      values: { email: input.email },
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    // Mensaje genérico: no revelamos si el correo existe o no.
    return { error: "Correo o contraseña incorrectos.", values: { email: input.email } };
  }

  revalidatePath("/", "layout");
  redirect(next);
}

export async function signUp(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const input = {
    fullName: getString(formData, "fullName"),
    email: getString(formData, "email"),
    password: getString(formData, "password"),
  };
  const values = { fullName: input.fullName, email: input.email };
  const next = safeRedirectPath(formData.get("next"));

  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: "Revisa los campos marcados.",
      fieldErrors: firstFieldErrors(parsed.error),
      values,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      // Lo lee el trigger handle_new_user para llenar profiles.full_name.
      data: { full_name: parsed.data.fullName },
    },
  });

  if (error) {
    let message = "No pudimos crear la cuenta. Intenta de nuevo.";
    if (error.code === "user_already_exists") message = "Ya existe una cuenta con ese correo.";
    if (error.code === "weak_password") message = "La contraseña es demasiado débil.";
    return { error: message, values };
  }

  // Si "Confirm email" estuviera activado, no habría sesión todavía.
  if (!data.session) {
    return {
      error: null,
      message: "Cuenta creada. Revisa tu correo para confirmarla.",
      values,
    };
  }

  revalidatePath("/", "layout");
  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}