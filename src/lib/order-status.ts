import type { Database } from "@/types/database";

export type OrderStatus = Database["public"]["Enums"]["order_status"];

// Record<OrderStatus, ...> obliga a cubrir TODOS los estados.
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
  cancelled: "bg-stone-100 text-stone-600",
};

/** A qué estados se puede pasar desde cada estado. */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  // Object.hasOwn y no "in": "toString" in {} es true por el prototipo.
  return typeof value === "string" && Object.hasOwn(ORDER_STATUS_LABELS, value);
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_STATUS_TRANSITIONS[from].includes(to);
}