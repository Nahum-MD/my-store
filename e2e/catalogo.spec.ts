import { expect, test } from "@playwright/test";

test.describe("Catálogo", () => {
  test("busca productos por texto", async ({ page }) => {
    await page.goto("/productos");
    await page.getByLabel("Buscar").fill("cuad");
    await page.getByRole("button", { name: "Aplicar" }).click();

    await expect(page).toHaveURL(/q=cuad/);
    await expect(page.getByRole("heading", { name: "Cuaderno profesional de raya" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Libreta punteada A5" })).toHaveCount(0);
  });

  test("filtra por categoría desde la URL", async ({ page }) => {
    await page.goto("/productos?categoria=escritura");

    await expect(page.getByRole("heading", { level: 1, name: "Escritura" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Acuarelas en pastilla (24 colores)" }),
    ).toHaveCount(0);
  });

  test("muestra el detalle de un producto", async ({ page }) => {
    await page.goto("/productos/libreta-punteada-a5");

    await expect(page.getByRole("heading", { level: 1, name: "Libreta punteada A5" })).toBeVisible();
    await expect(page).toHaveTitle(/Libreta punteada A5/);
  });

  test("responde 404 para un producto inactivo", async ({ page }) => {
    const response = await page.goto("/productos/pluma-fuente-edicion-limitada");
    expect(response?.status()).toBe(404);
  });
});