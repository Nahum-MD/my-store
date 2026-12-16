import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { OrderStatusForm } from "@/components/admin/order-status-form";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { updateOrderStatus } from "@/lib/admin/actions";
import { getAdminOrder } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime, formatOrderNumber, formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin · Pedido",
};

export default async function AdminOrderPage(props: PageProps<"/admin/pedidos/[id]">) {
  await requireAdmin();

  const { id } = await props.params;
  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  const order = await getAdminOrder(id);
  if (!order) {
    notFound();
  }

  return (
    <div>
      <nav className="mb-6 text-sm text-stone-500">
        <Link href="/admin/pedidos" className="hover:underline">
          Pedidos
        </Link>
        <span className="mx-2">/</span>
        <span>{formatOrderNumber(order.id)}</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-4xl tracking-tight">Pedido {formatOrderNumber(order.id)}</h1>
        <OrderStatusBadge status={order.status} />
      </div>

      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-stone-500">Cliente</dt>
          <dd>{order.profile?.full_name ?? "—"}</dd>
          <dd className="text-stone-500">{order.customer_email}</dd>
        </div>
        <div>
          <dt className="text-stone-500">Fechas</dt>
          <dd>Creado: {formatDateTime(order.created_at)}</dd>
          <dd>Última actualización: {formatDateTime(order.updated_at)}</dd>
        </div>
        {order.stripe_payment_intent_id && (
          <div>
            <dt className="text-stone-500">Pago en Stripe</dt>
            <dd>
              <a
                href={`https://dashboard.stripe.com/test/payments/${order.stripe_payment_intent_id}`}
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                {order.stripe_payment_intent_id}
              </a>
            </dd>
          </div>
        )}
      </dl>

      <section className="mt-8 rounded-lg border border-stone-200 p-6">
        {/* key: al cambiar el estado, el formulario se reinicia con las nuevas opciones. */}
        <OrderStatusForm
          key={order.status}
          currentStatus={order.status}
          action={updateOrderStatus.bind(null, order.id, order.status)}
        />
      </section>

      <table className="mt-8 w-full text-sm">
        <thead className="border-b border-stone-200 text-left text-stone-500">
          <tr>
            <th className="py-3 font-medium">Producto</th>
            <th className="py-3 text-right font-medium">Precio</th>
            <th className="py-3 text-right font-medium">Cantidad</th>
            <th className="py-3 text-right font-medium">Importe</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200">
          {order.order_items.map((item) => (
            <tr key={item.id}>
              <td className="py-3">{item.product_name}</td>
              <td className="py-3 text-right">{formatPrice(item.unit_price_cents)}</td>
              <td className="py-3 text-right">{item.quantity}</td>
              <td className="py-3 text-right">{formatPrice(item.unit_price_cents * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-stone-900">
          <tr>
            <td colSpan={3} className="py-3 text-right font-semibold">
              Total
            </td>
            <td className="py-3 text-right font-semibold">{formatPrice(order.total_cents)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}