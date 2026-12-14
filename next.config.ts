import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tailwind CSS: la plantilla lo procesa con un loader de Turbopack.
  // No borrar: sin esto no se aplica ningún estilo.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "placehold.co" },
      // Supabase Storage: solo los buckets públicos de este proyecto.
      {
        protocol: "https",
        hostname: "ezfhuveojmrzngzyaqvf.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;