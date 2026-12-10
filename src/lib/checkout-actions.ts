"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { buildCheckoutLines, checkoutRequestSchema } from "@/lib/checkout";
import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

export type CheckoutResult = { error: string };

async function getOrigin(): Promise<string> {
  // Next.js verifica que el Origin de una Server Action coincida con el host,
  // así que funciona igual en local, en Preview y en Producción.
  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin) {
    throw new Error("No se pudo determinar la URL del sitio.");
  }
  return origin;
}

/**
 * Una Server Action es un endpoint público: cualquiera puede llamarla con cualquier dato.
 * Por eso el parámetro es `unknown` y se valida con zod.
 */
export async function createCheckoutSession(input: unknown): Promise<CheckoutResult> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=%2Fcarrito");
  }

  const parsed = checkoutRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Tu carrito tiene datos inválidos. Vacíalo e inténtalo de nuevo." };
  }

  const productIds = [...new Set(parsed.data.map((item) => item.productId))];

  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, price_cents, stock, image_url")
    .in("id", productIds)
    .eq("is_active", true);

  if (error) {
    return { error: "No pudimos verificar tu carrito. Intenta de nuevo." };
  }

  const result = buildCheckoutLines(parsed.data, products);
  if (!result.ok) {
    return { error: result.error };
  }

  const origin = await getOrigin();
  let checkoutUrl: string | null = null;

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      client_reference_id: user.id,
      customer_email: user.email ?? undefined,
      metadata: { user_id: user.id },
      line_items: result.lines.map((line) => ({
        quantity: line.quantity,
        price_data: {
          currency: "mxn",
          unit_amount: line.unitPriceCents,
          product_data: {
            name: line.name,
            images: line.imageUrl ? [line.imageUrl] : undefined,
            // El webhook lo usa para saber qué producto descontar.
            metadata: { product_id: line.productId },
          },
        },
      })),
      success_url: `${origin}/checkout/exito?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/carrito`,
    });
    checkoutUrl = session.url;
  } catch (stripeError) {
    console.error("Error al crear la sesión de Stripe:", stripeError);
    return { error: "No pudimos iniciar el pago. Intenta de nuevo." };
  }

  if (!checkoutUrl) {
    return { error: "No pudimos iniciar el pago. Intenta de nuevo." };
  }

  // redirect() fuera del try: funciona lanzando una excepción especial,
  // y el catch la atraparía por error.
  redirect(checkoutUrl);
}