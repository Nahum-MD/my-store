import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { OrderStatusBadge } from "@/components/order-status-badge";
import { requireProfile } from "@/lib/auth";
import { getMyOrder } from "@/lib/customer-orders";
import { formatDateTime, formatOrderNumber, formatPrice } from "@/lib/format";

export async function generateMetadata(props: PageProps<"/pedidos/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  return { title: `Pedido ${formatOrderNumber(id)}` };
}

export default async function OrderDetailPage(props: PageProps<"/pedidos/[id]">) {
  const { id } = await props.params;
  const profile = await requireProfile(`/pedidos/${id}`);

  // Un id que no es UUID ni siquiera llega a la base de datos (Postgres daría error 500).
  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  const order = await getMyOrder(id, profile.id);
  if (!order) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <nav className="mb-8 text-sm text-stone-500">
        <Link href="/pedidos" className="hover:underline">
          Mis pedidos
        </Link>
        <span className="mx-2">/</span>
        <span>{formatOrderNumber(order.id)}</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-4xl tracking-tight">Pedido {formatOrderNumber(order.id)}</h1>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-2 text-sm text-stone-500">
        Realizado el {formatDateTime(order.created_at)}
        {order.customer_email && <> · {order.customer_email}</>}
      </p>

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
              <td className="py-3">
                {/* product es null si el producto se borró o ya no está activo. */}
                {item.product ? (
                  <Link href={`/productos/${item.product.slug}`} className="hover:underline">
                    {item.product_name}
                  </Link>
                ) : (
                  item.product_name
                )}
              </td>
              <td className="py-3 text-right">{formatPrice(item.unit_price_cents)}</td>
              <td className="py-3 text-right">{item.quantity}</td>
              <td className="py-3 text-right">
                {formatPrice(item.unit_price_cents * item.quantity)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-stone-900">
          <tr>
            <td colSpan={3} className="py-3 text-right font-semibold">
              Total pagado
            </td>
            <td className="py-3 text-right font-semibold">{formatPrice(order.total_cents)}</td>
          </tr>
        </tfoot>
      </table>
    </main>
  );
}