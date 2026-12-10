import "server-only";

import Stripe from "stripe";

import { requiredServerEnv } from "@/lib/env.server";

let stripe: Stripe | null = null;

/** Cliente de Stripe (uno solo por proceso). */
export function getStripe(): Stripe {
  if (!stripe) {
    stripe = new Stripe(requiredServerEnv("STRIPE_SECRET_KEY"));
  }
  return stripe;
}