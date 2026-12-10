import { test } from "@playwright/test";

import { hasCustomer, login } from "./helpers";

test.describe("Checkout", () => {
  test.skip(!hasCustomer, "Define E2E_CUSTOMER_EMAIL y E2E_CUSTOMER_PASSWORD.");

  test("con sesión, el pago redirige a Stripe Checkout", async ({ page }) => {
    await login(page);

    await page.goto("/productos/libreta-punteada-a5");
    await page.getByRole("button", { name: "Agregar al carrito" }).click();

    await page.goto("/carrito");
    await page.getByRole("button", { name: "Proceder al pago" }).click();

    // Crea una sesión de Checkout en modo de prueba; sin pagar, expira sola.
    await page.waitForURL(/checkout\.stripe\.com/);
  });
});