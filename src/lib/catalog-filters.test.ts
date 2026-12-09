import { describe, expect, it } from "vitest";

import {
  escapeLike,
  hasActiveFilters,
  parseCatalogFilters,
  parsePesosToCents,
} from "@/lib/catalog-filters";

describe("parseCatalogFilters", () => {
  it("usa valores por defecto sin parámetros", () => {
    expect(parseCatalogFilters({})).toEqual({
      q: "",
      categoria: null,
      minCents: null,
      maxCents: null,
      soloDisponibles: false,
      orden: "nombre",
    });
  });

  it("limpia espacios y usa el primer valor si se repite", () => {
    expect(parseCatalogFilters({ q: ["  cuaderno ", "otro"] }).q).toBe("cuaderno");
  });

  it("convierte pesos a centavos e ignora valores inválidos", () => {
    const filters = parseCatalogFilters({ min: "100", max: "abc" });
    expect(filters.minCents).toBe(10000);
    expect(filters.maxCents).toBeNull();
  });

  it("corrige un rango invertido", () => {
    const filters = parseCatalogFilters({ min: "300", max: "100" });
    expect(filters.minCents).toBe(10000);
    expect(filters.maxCents).toBe(30000);
  });

  it("ignora un orden desconocido", () => {
    expect(parseCatalogFilters({ orden: "hackear" }).orden).toBe("nombre");
  });

  it("acepta un orden válido", () => {
    expect(parseCatalogFilters({ orden: "precio-desc" }).orden).toBe("precio-desc");
  });

  it("solo activa 'disponibles' con el valor 1", () => {
    expect(parseCatalogFilters({ disponibles: "1" }).soloDisponibles).toBe(true);
    expect(parseCatalogFilters({ disponibles: "true" }).soloDisponibles).toBe(false);
  });

  it("trata una categoría vacía como sin filtro", () => {
    expect(parseCatalogFilters({ categoria: "" }).categoria).toBeNull();
  });
});

describe("parsePesosToCents", () => {
  it("redondea correctamente los decimales", () => {
    expect(parsePesosToCents("149.99")).toBe(14999);
  });

  it("rechaza valores negativos", () => {
    expect(parsePesosToCents("-5")).toBeNull();
  });
});

describe("escapeLike", () => {
  it("escapa los comodines de LIKE", () => {
    expect(escapeLike("100%_off")).toBe("100\\%\\_off");
  });
});

describe("hasActiveFilters", () => {
  it("detecta si hay algún filtro activo", () => {
    expect(hasActiveFilters(parseCatalogFilters({}))).toBe(false);
    expect(hasActiveFilters(parseCatalogFilters({ q: "lapiz" }))).toBe(true);
  });
});