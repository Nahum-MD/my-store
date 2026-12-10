import "server-only";

import { createClient } from "@supabase/supabase-js";

import { SUPABASE_URL } from "@/lib/env";
import { requiredServerEnv } from "@/lib/env.server";
import type { Database } from "@/types/database";

/**
 * Cliente con la llave secreta: SE SALTA RLS.
 * Úsalo solo en código de servidor que no depende del usuario (por ejemplo, webhooks).
 */
export function createAdminClient() {
  return createClient<Database>(SUPABASE_URL, requiredServerEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}