import type { Database } from "@/types/database";

export type OrderStatus = Database["public"]["Enums"]["order_status"];

// Record<OrderStatus, string> obliga a cubrir TODOS los estados:
// si mañana agregas uno en la base de datos y regeneras los tipos,
// TypeScript marca error aquí hasta que le pongas etiqueta y estilo.
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  paid: "Pagado",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  paid: "bg-blue-50 text-blue-700",
  shipped: "bg-amber-50 text-amber-800",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-zinc-100 text-zinc-600",
};