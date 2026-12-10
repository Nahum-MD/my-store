/** "Lápices & Plumas (12 piezas)" → "lapices-plumas-12-piezas" */
export function slugify(value: string): string {
  return value
    .normalize("NFD") // separa letras y acentos: "á" → "a" + "´"
    .replace(/[\u0300-\u036f]/g, "") // quita los acentos (también la tilde de la ñ)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // todo lo demás se vuelve guion
    .replace(/^-+|-+$/g, "") // sin guiones al inicio ni al final
    .slice(0, 120)
    .replace(/-+$/, "");
}