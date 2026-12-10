import { expect, test } from "@playwright/test";

import { cartLink } from "./helpers";

test("agrega, persiste y edita el carrito", async ({ page }) => {
  // Cada prueba usa un navegador limpio: el carrito empieza vacío.
  await page.goto("/productos/libreta-punteada-a5");
  await page.getByRole("button", { name: "Agregar al carrito" }).click();
  await expect(cartLink(page)).toHaveAccessibleName("Carrito, 1 artículo");

  // Persiste al recargar (localStorage).
  await page.reload();
  await expect(cartLink(page)).toHaveAccessibleName("Carrito, 1 artículo");

  // Cambiar cantidad y eliminar desde /carrito.
  await page.goto("/carrito");
  await page.getByRole("button", { name: "Agregar uno de Libreta punteada A5" }).click();
  await expect(cartLink(page)).toHaveAccessibleName("Carrito, 2 artículos");

  await page.getByRole("button", { name: "Eliminar" }).click();
  await expect(page.getByText("Tu carrito está vacío.")).toBeVisible();
});