import type { ZodError } from "zod";

/** Convierte los errores de zod en { campo: "primer mensaje" }, solo para los campos conocidos. */
export function firstFieldErrors<F extends string>(
  error: ZodError,
  fields: readonly F[],
): Partial<Record<F, string>> {
  const isField = (value: PropertyKey | undefined): value is F =>
    typeof value === "string" && (fields as readonly string[]).includes(value);

  const result: Partial<Record<F, string>> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (isField(field) && !result[field]) {
      result[field] = issue.message;
    }
  }

  return result;
}