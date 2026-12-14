import type { Metadata } from "next";
import Link from "next/link";

import { OrderStatusBadge } from "@/components/order-status-badge";
import { requireProfile } from "@/lib/auth";
import { getMyOrders } from "@/lib/customer-orders";
import { formatDateTime, formatOrderNumber, formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Mis pedidos",
};

export default async function OrdersPage() {
  const profile = await requireProfile("/pedidos");
  const orders = await getMyOrders(profile.id);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-bold">Mis pedidos</h1>

      {orders.length === 0 ? (
        <div className="mt-8 flex flex-col items-start gap-4">
          <p className="text-stone-600">Todavía no has hecho ningún pedido.</p>
          <Link
            href="/productos"
            className="rounded-md bg-stone-900 px-5 py-3 text-sm font-medium text-white hover:bg-stone-700"
          >
            Ver productos
          </Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-stone-200 border-y border-stone-200">
          {orders.map((order) => {
            const itemCount = order.order_items.reduce((total, item) => total + item.quantity, 0);

            return (
              <li key={order.id}>
                <Link
                  href={`/pedidos/${order.id}`}
                  className="flex flex-wrap items-center justify-between gap-4 py-5 hover:bg-stone-50"
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">Pedido {formatOrderNumber(order.id)}</span>
                    <span className="text-sm text-stone-500">{formatDateTime(order.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <OrderStatusBadge status={order.status} />
                    <span className="text-sm text-stone-500">
                      {itemCount} {itemCount === 1 ? "artículo" : "artículos"}
                    </span>
                    <span className="font-medium">{formatPrice(order.total_cents)}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}