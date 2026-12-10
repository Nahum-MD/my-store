import type Stripe from "stripe";

import { requiredServerEnv } from "@/lib/env.server";
import { fulfillCheckout } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Falta la firma de Stripe.", { status: 400 });
  }

  // La firma se calcula sobre el cuerpo EXACTO: hay que leerlo como texto, sin parsear.
  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      requiredServerEnv("STRIPE_WEBHOOK_SECRET"),
    );
  } catch (error) {
    console.error("Firma de webhook inválida:", error);
    return new Response("Firma inválida.", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        if (session.payment_status === "paid") {
          const orderId = await fulfillCheckout(session.id);
          console.log(`Pedido ${orderId} registrado para la sesión ${session.id}`);
        }
        break;
      }
      default:
        // Eventos que no nos interesan: respondemos 200 para que Stripe no los reintente.
        break;
    }
  } catch (error) {
    console.error(`Error procesando ${event.type}:`, error);
    // 500 → Stripe reintentará más tarde. Es seguro gracias a la idempotencia.
    return new Response("Error al procesar el evento.", { status: 500 });
  }

  return Response.json({ received: true });
}