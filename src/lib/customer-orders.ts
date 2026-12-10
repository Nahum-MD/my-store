import "server-only";

import { createClient } from "@/lib/supabase/server";

// Cliente con la sesión del usuario: RLS solo le deja ver sus pedidos.
// El .eq("user_id") además evita que un admin vea aquí los pedidos de todos.

export async function getMyOrders(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select("id, status, total_cents, created_at, order_items(quantity)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`No se pudieron cargar tus pedidos: ${error.message}`);
  }

  return data;
}

export async function getMyOrder(orderId: string, userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, status, total_cents, customer_email, created_at, order_items(id, product_name, unit_price_cents, quantity, product:products(slug))",
    )
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo cargar el pedido: ${error.message}`);
  }

  return data; // null si no existe o no es suyo
}

export type MyOrderSummary = Awaited<ReturnType<typeof getMyOrders>>[number];
export type MyOrderDetail = NonNullable<Awaited<ReturnType<typeof getMyOrder>>>;