import type { Metadata } from "next";
import Link from "next/link";

import { OrderStatusBadge } from "@/components/order-status-badge";
import { getAdminOrders } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime, formatOrderNumber, formatPrice } from "@/lib/format";
import { isOrderStatus, ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/order-status";

export const metadata: Metadata = {
  title: "Admin · Pedidos",
};

const FILTERS: { label: string; status: OrderStatus | null }[] = [
  { label: "Todos", status: null },
  ...(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((status) => ({
    label: ORDER_STATUS_LABELS[status],
    status,
  })),
];

export default async function AdminOrdersPage(props: PageProps<"/admin/pedidos">) {
  await requireAdmin();

  const { estado } = await props.searchParams;
  const status = isOrderStatus(estado) ? estado : null;
  const orders = await getAdminOrders(status);

  return (
    <div>
      <h1 className="font-serif text-4xl tracking-tight">Pedidos</h1>

      <nav className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = filter.status === status;
          return (
            <Link
              key={filter.label}
              href={filter.status ? `/admin/pedidos?estado=${filter.status}` : "/admin/pedidos"}
              className={`rounded-full px-3 py-1 text-sm ${
                active ? "bg-stone-900 text-white" : "border border-stone-300 hover:bg-stone-50"
              }`}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>

      {orders.length === 0 ? (
        <p className="mt-8 text-stone-600">No hay pedidos con ese estado.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-stone-200 text-left text-stone-500">
              <tr>
                <th className="py-3 font-medium">Pedido</th>
                <th className="py-3 font-medium">Fecha</th>
                <th className="py-3 font-medium">Cliente</th>
                <th className="py-3 font-medium">Estado</th>
                <th className="py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="py-3">
                    <Link href={`/admin/pedidos/${order.id}`} className="font-medium hover:underline">
                      {formatOrderNumber(order.id)}
                    </Link>
                  </td>
                  <td className="py-3 text-stone-600">{formatDateTime(order.created_at)}</td>
                  <td className="py-3">
                    <p>{order.profile?.full_name ?? "—"}</p>
                    <p className="text-xs text-stone-500">{order.customer_email}</p>
                  </td>
                  <td className="py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="py-3 text-right font-medium">{formatPrice(order.total_cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}