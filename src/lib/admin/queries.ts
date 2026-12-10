import "server-only";

import { escapeLike } from "@/lib/catalog-filters";
import type { OrderStatus } from "@/lib/order-status";
import { createClient } from "@/lib/supabase/server";

// Todas usan la sesión del admin: RLS (is_admin) es lo que permite ver todo.

export async function getAdminStats() {
  const supabase = await createClient();

  const [activeProducts, soldOutProducts, ordersToShip] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true)
      .eq("stock", 0),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "paid"),
  ]);

  for (const result of [activeProducts, soldOutProducts, ordersToShip]) {
    if (result.error) {
      throw new Error(`No se pudo cargar el resumen: ${result.error.message}`);
    }
  }

  return {
    activeProducts: activeProducts.count ?? 0,
    soldOutProducts: soldOutProducts.count ?? 0,
    ordersToShip: ordersToShip.count ?? 0,
  };
}

export async function getAdminProducts(q: string) {
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select("id, name, slug, price_cents, stock, is_active, category:categories(name)")
    .order("name", { ascending: true });

  if (q) {
    query = query.ilike("name", `%${escapeLike(q)}%`);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`No se pudieron cargar los productos: ${error.message}`);
  }
  return data;
}

export async function getAdminProduct(productId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, description, price_cents, stock, image_url, is_active, category_id")
    .eq("id", productId)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo cargar el producto: ${error.message}`);
  }
  return data;
}

export async function getAdminOrders(status: OrderStatus | null) {
  const supabase = await createClient();

  let query = supabase
    .from("orders")
    .select("id, status, total_cents, customer_email, created_at, profile:profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`No se pudieron cargar los pedidos: ${error.message}`);
  }
  return data;
}

export async function getAdminOrder(orderId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, status, total_cents, customer_email, stripe_payment_intent_id, created_at, updated_at, profile:profiles(full_name), order_items(id, product_name, unit_price_cents, quantity)",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo cargar el pedido: ${error.message}`);
  }
  return data;
}