/**
 * Valida el destino de ?next= para evitar "open redirects":
 * solo se permiten rutas internas como "/cuenta" o "/productos?q=x".
 */
export function safeRedirectPath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string" || value === "") return fallback;

  // Debe empezar con "/" pero no con "//" ni "/\": los navegadores interpretan
  // "//sitio-malicioso.com" como otro dominio.
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }

  return value;
}