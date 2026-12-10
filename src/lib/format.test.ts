import { describe, expect, it } from "vitest";

import { formatDateTime, formatOrderNumber, formatPrice } from "@/lib/format";

describe("formatPrice", () => {
  it("convierte centavos a pesos mexicanos", () => {
    expect(formatPrice(4500)).toBe("$45.00");
    expect(formatPrice(1234567)).toBe("$12,345.67");
    expect(formatPrice(0)).toBe("$0.00");
  });
});

describe("formatDateTime", () => {
  it("muestra la fecha en la zona horaria de México, no en UTC", () => {
    // 03:00 UTC del 10 de diciembre = 21:00 del 9 de diciembre en Ciudad de México.
    expect(formatDateTime("2026-12-10T03:00:00Z")).toContain("9 de diciembre de 2026");
  });
});

describe("formatOrderNumber", () => {
  it("usa los primeros 8 caracteres del UUID en mayúsculas", () => {
    expect(formatOrderNumber("a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d")).toBe("#A1B2C3D4");
  });
});