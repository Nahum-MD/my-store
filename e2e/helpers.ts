import { expect, type Page } from "@playwright/test";

export const customer = {
  email: process.env.E2E_CUSTOMER_EMAIL ?? "",
  password: process.env.E2E_CUSTOMER_PASSWORD ?? "",
};

export const hasCustomer = customer.email !== "" && customer.password !== "";

/** Inicia sesión como el cliente de pruebas y espera a que el encabezado lo refleje. */
export async function login(page: Page, next = "/") {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Correo").fill(customer.email);
  await page.getByLabel("Contraseña").fill(customer.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("link", { name: "Mi cuenta" })).toBeVisible();
}

/** El enlace del carrito en el encabezado (su nombre accesible incluye el conteo). */
export function cartLink(page: Page) {
  return page.getByRole("link", { name: /^Carrito, / });
}