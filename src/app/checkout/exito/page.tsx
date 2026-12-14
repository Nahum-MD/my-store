import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type Stripe from "stripe";

import { ClearCartOnMount } from "@/components/clear-cart-on-mount";
import { requireProfile } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { getStripe } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Pago",
};

export default async function CheckoutSuccessPage(props: PageProps<"/checkout/exito">) {
  const profile = await requireProfile("/carrito");
  const { session_id: sessionId } = await props.searchParams;

  if (typeof sessionId !== "string" || !sessionId.startsWith("cs_")) {
    notFound();
  }

  let session: Stripe.Checkout.Session;
  try {
    session = await getStripe().checkout.sessions.retrieve(sessionId);
  } catch {
    notFound();
  }

  // Nadie puede ver la sesión de pago de otra persona.
  if (session.client_reference_id !== profile.id) {
    notFound();
  }

  const paid = session.payment_status === "paid";

  return (
    <main className="mx-auto flex max-w-2xl flex-col items-start gap-4 px-6 py-16">
      {paid && <ClearCartOnMount />}

      <h1 className="text-3xl font-bold">
        {paid ? "¡Gracias por tu compra!" : "Estamos procesando tu pago"}
      </h1>
      <p className="text-stone-600">
        {paid
          ? `Recibimos tu pago por ${formatPrice(session.amount_total ?? 0)}. Tu pedido aparecerá en tu historial en unos segundos.`
          : "Cuando Stripe confirme el pago, tu pedido aparecerá en tu historial."}
      </p>

      <div className="mt-4 flex flex-wrap gap-4">
        <Link
          href="/pedidos"
          className="rounded-md bg-stone-900 px-5 py-3 text-sm font-medium text-white hover:bg-stone-700"
        >
          Ver mis pedidos
        </Link>
        <Link
          href="/productos"
          className="rounded-md border border-stone-300 px-5 py-3 text-sm font-medium hover:bg-stone-50"
        >
          Seguir comprando
        </Link>
      </div>
    </main>
  );
}