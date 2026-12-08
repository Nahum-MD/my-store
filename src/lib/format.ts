const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

/** Convierte centavos a texto de moneda: 4500 → "$45.00" */
export function formatPrice(cents: number): string {
  return mxn.format(cents / 100);
}