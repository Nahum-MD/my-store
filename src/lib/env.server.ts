import "server-only";

type ServerEnvName = "SUPABASE_SECRET_KEY" | "STRIPE_SECRET_KEY" | "STRIPE_WEBHOOK_SECRET";

/** Variables secretas: solo existen en el servidor. Se leen al usarlas, no al compilar. */
export function requiredServerEnv(name: ServerEnvName): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}. Revisa .env.local o Vercel.`);
  }
  return value;
}