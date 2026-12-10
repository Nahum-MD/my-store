const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

/** Convierte centavos a texto de moneda: 4500 → "$45.00" */
export function formatPrice(cents: number): string {
  return mxn.format(cents / 100);
}

// Zona horaria explícita: Vercel ejecuta el servidor en UTC.
// Sin esto, un pedido de las 9 p.m. en México aparecería con fecha del día siguiente.
const dateTime = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "America/Mexico_City",
});

/** "2026-12-09T18:30:00Z" → "9 de diciembre de 2026, 12:30 p.m." */
export function formatDateTime(value: string | Date): string {
  return dateTime.format(new Date(value));
}

/** Número corto y legible a partir del UUID: "#A1B2C3D4" */
export function formatOrderNumber(orderId: string): string {
  return `#${orderId.slice(0, 8).toUpperCase()}`;
}