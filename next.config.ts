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
    remotePatterns: [{ protocol: "https", hostname: "placehold.co" }],
  },
};

export default nextConfig;