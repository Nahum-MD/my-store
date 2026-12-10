import { defineConfig, devices } from "@playwright/test";

// Next.js lee .env.local por sí solo; Playwright no. En CI el archivo no existe
// y las variables vienen del entorno de GitHub Actions.
try {
  process.loadEnvFile(".env.local");
} catch {
  // Sin .env.local: se usan las variables del entorno.
}

const isCI = Boolean(process.env.CI);
// Para probar contra producción: PLAYWRIGHT_BASE_URL=https://tu-sitio.vercel.app
const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL;
const baseURL = externalBaseURL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI, // falla si alguien olvidó un test.only
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  // En desarrollo, la primera visita a cada ruta compila: damos más margen.
  timeout: isCI ? 30_000 : 60_000,
  expect: { timeout: 10_000 },
  reporter: isCI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "on-failure" }]],
  use: {
    baseURL,
    locale: "es-MX",
    timezoneId: "America/Mexico_City",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Arranca la app automáticamente, salvo que probemos contra una URL externa.
  webServer: externalBaseURL
    ? undefined
    : {
        command: isCI ? "npm run start" : "npm run dev",
        url: baseURL,
        reuseExistingServer: !isCI, // en local, si ya tienes "npm run dev" abierto, lo usa
        timeout: 120_000,
      },
});