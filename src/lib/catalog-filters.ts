// Lógica pura para leer y validar los filtros del catálogo desde la URL.
// No importa nada de servidor: se puede probar con Vitest y usar en cualquier lado.

export const SORT_OPTIONS = [
  { value: "nombre", label: "Nombre (A-Z)" },
  { value: "precio-asc", label: "Precio: menor a mayor" },
  { value: "precio-desc", label: "Precio: mayor a menor" },
  { value: "nuevos", label: "Más recientes" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export type CatalogFilters = {
  q: string;
  categoria: string | null;
  minCents: number | null;
  maxCents: number | null;
  soloDisponibles: boolean;
  orden: SortOption;
};

export type SearchParams = Record<string, string | string[] | undefined>;

/** Si un parámetro viene repetido (?q=a&q=b), usamos el primero. */
function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** "150" → 15000 centavos. Vacío o inválido → null. */
export function parsePesosToCents(value: string | undefined): number | null {
  if (!value) return null;
  const pesos = Number(value);
  if (!Number.isFinite(pesos) || pesos < 0) return null;
  return Math.round(pesos * 100);
}

function isSortOption(value: string | undefined): value is SortOption {
  return SORT_OPTIONS.some((option) => option.value === value);
}

export function parseCatalogFilters(searchParams: SearchParams): CatalogFilters {
  const q = (first(searchParams.q) ?? "").trim().slice(0, 100);
  const categoria = first(searchParams.categoria)?.trim() || null;

  let minCents = parsePesosToCents(first(searchParams.min));
  let maxCents = parsePesosToCents(first(searchParams.max));

  // Si el usuario invierte el rango (min 300, max 100), lo corregimos.
  if (minCents !== null && maxCents !== null && minCents > maxCents) {
    [minCents, maxCents] = [maxCents, minCents];
  }

  const orden = first(searchParams.orden);

  return {
    q,
    categoria,
    minCents,
    maxCents,
    soloDisponibles: first(searchParams.disponibles) === "1",
    orden: isSortOption(orden) ? orden : "nombre",
  };
}

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return (
    filters.q !== "" ||
    filters.categoria !== null ||
    filters.minCents !== null ||
    filters.maxCents !== null ||
    filters.soloDisponibles
  );
}

/**
 * Escapa los comodines de LIKE para buscar el texto literal.
 * Sin esto, buscar "%" coincidiría con todos los productos.
 */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}