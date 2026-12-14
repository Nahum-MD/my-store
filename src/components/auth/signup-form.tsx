"use client";

import { useActionState } from "react";

import { FormField } from "@/components/form-field";
import { signUp, type AuthFormState } from "@/lib/auth-actions";

const initialState: AuthFormState = { error: null };

type SignupFormProps = {
  next: string;
};

export function SignupForm({ next }: SignupFormProps) {
  const [state, formAction, pending] = useActionState(signUp, initialState);

  return (
    <form action={formAction} noValidate className="mt-8 flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />

      <FormField
        label="Nombre"
        name="fullName"
        autoComplete="name"
        defaultValue={state.values?.fullName}
        error={state.fieldErrors?.fullName}
      />
      <FormField
        label="Correo"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <FormField
        label="Contraseña (mínimo 8 caracteres)"
        name="password"
        type="password"
        autoComplete="new-password"
        error={state.fieldErrors?.password}
      />

      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-stone-900 px-5 py-3 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
      >
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </button>
    </form>
  );
}