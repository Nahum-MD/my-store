import "server-only";

import type Stripe from "stripe";

import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

function toOrderItem(item: Stripe.LineItem) {
  const product = item.price?.product;

  // product puede ser: un id (string), un Product, o un DeletedProduct.
  const productId =
    product && typeof product === "object" && !product.deleted
      ? product.metadata.product_id
      : undefined;

  if (!productId) {
    throw new Error(`El renglón ${item.id} no tiene product_id en metadata.`);
  }

  return {
    product_id: productId,
    product_name: item.description ?? "Producto",
    unit_price_cents: item.price?.unit_amount ?? 0,
    quantity: item.quantity ?? 1,
  };
}

/**
 * Crea el pedido de una sesión de Checkout pagada.
 * Es seguro llamarla varias veces con la misma sesión (idempotente).
 */
export async function fulfillCheckout(sessionId: string): Promise<string | null> {
  const stripe = getStripe();

  // Volvemos a consultar a Stripe: es la fuente de verdad, no el contenido del evento.
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") {
    return null;
  }

  const userId = session.client_reference_id;
  if (!userId) {
    throw new Error(`La sesión ${session.id} no tiene client_reference_id.`);
  }

  const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
    limit: 100,
    expand: ["data.price.product"],
  });

  const supabase = createAdminClient();
  const { data: orderId, error } = await supabase.rpc("create_order_from_checkout", {
    p_stripe_checkout_session_id: session.id,
    p_user_id: userId,
    p_total_cents: session.amount_total ?? 0,
    p_currency: session.currency ?? "mxn",
    p_items: lineItems.data.map(toOrderItem),
    p_customer_email: session.customer_details?.email ?? session.customer_email ?? undefined,
    p_stripe_payment_intent_id:
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id,
  });

  if (error) {
    throw new Error(`No se pudo crear el pedido: ${error.message}`);
  }

  return orderId;
}