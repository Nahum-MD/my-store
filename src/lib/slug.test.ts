import { describe, expect, it } from "vitest";

import { slugify } from "@/lib/slug";

describe("slugify", () => {
  it("convierte a minúsculas, quita acentos y símbolos", () => {
    expect(slugify("Cuaderno Profesional de Raya")).toBe("cuaderno-profesional-de-raya");
    expect(slugify("Lápices & Plumas (12 piezas)")).toBe("lapices-plumas-12-piezas");
    expect(slugify("  Año 2027!!  ")).toBe("ano-2027");
  });

  it("devuelve vacío si no hay letras ni números", () => {
    expect(slugify("¡¡¡")).toBe("");
  });
});