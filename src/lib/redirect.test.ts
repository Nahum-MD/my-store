import { describe, expect, it } from "vitest";

import { safeRedirectPath } from "@/lib/redirect";

describe("safeRedirectPath", () => {
  it("permite rutas internas, con o sin query", () => {
    expect(safeRedirectPath("/cuenta")).toBe("/cuenta");
    expect(safeRedirectPath("/productos?q=cuaderno")).toBe("/productos?q=cuaderno");
  });

  it("rechaza URLs externas", () => {
    expect(safeRedirectPath("https://sitio-malicioso.com")).toBe("/");
  });

  it("rechaza URLs relativas al protocolo (//)", () => {
    expect(safeRedirectPath("//sitio-malicioso.com")).toBe("/");
  });

  it("rechaza la variante con diagonal invertida", () => {
    expect(safeRedirectPath("/\\sitio-malicioso.com")).toBe("/");
  });

  it("rechaza valores vacíos o que no son texto", () => {
    expect(safeRedirectPath("")).toBe("/");
    expect(safeRedirectPath(null)).toBe("/");
    expect(safeRedirectPath(["/cuenta"])).toBe("/");
  });

  it("rechaza rutas sin diagonal inicial y respeta el valor por defecto", () => {
    expect(safeRedirectPath("cuenta")).toBe("/");
    expect(safeRedirectPath("cuenta", "/login")).toBe("/login");
  });
});