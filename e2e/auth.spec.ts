import { expect, test } from "@playwright/test";

import { customer, hasCustomer, login } from "./helpers";

test.describe("Autenticación", () => {
  test("redirige a login al entrar a una página privada", async ({ page }) => {
    await page.goto("/cuenta");
    await expect(page).toHaveURL(/\/login\?next=%2Fcuenta/);
  });

  test("muestra un error con credenciales incorrectas", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo").fill("nadie@prueba.com");
    await page.getByLabel("Contraseña").fill("incorrecta123");
    await page.getByRole("button", { name: "Entrar" }).click();

    await expect(page.getByText("Correo o contraseña incorrectos.")).toBeVisible();
  });
});

test.describe("Con sesión de cliente", () => {
  test.skip(!hasCustomer, "Define E2E_CUSTOMER_EMAIL y E2E_CUSTOMER_PASSWORD.");

  test("inicia sesión y regresa a la página solicitada", async ({ page }) => {
    await page.goto("/cuenta");
    await page.getByLabel("Correo").fill(customer.email);
    await page.getByLabel("Contraseña").fill(customer.password);
    await page.getByRole("button", { name: "Entrar" }).click();

    await expect(page).toHaveURL(/\/cuenta$/);
    await expect(page.getByRole("heading", { level: 1, name: "Mi cuenta" })).toBeVisible();
  });

  test("un cliente no puede entrar al panel de administración", async ({ page }) => {
    await login(page);
    const response = await page.goto("/admin");
    expect(response?.status()).toBe(404);
  });
});