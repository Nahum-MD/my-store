export type NavLink = {
  href: string;
  label: string;
};

/**
 * Navegación por actividad (idea tomada de tiendas como Present & Correct).
 * Los slugs deben coincidir con las categorías de la base de datos.
 */
export const SHOP_LINKS: readonly NavLink[] = [
  { href: "/productos", label: "Todo" },
  { href: "/productos?categoria=escritura", label: "Escribir" },
  { href: "/productos?categoria=arte-y-dibujo", label: "Dibujar" },
  { href: "/productos?categoria=organizacion", label: "Organizar" },
];

export const REPO_URL = "https://github.com/Nahum-MD/my-store";