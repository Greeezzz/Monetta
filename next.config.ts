import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Buka dev server lewat 127.0.0.1 atau IP LAN (tes PWA di HP) tanpa issue "cross-origin" di DevTools.
  allowedDevOrigins: ["127.0.0.1", "192.168.*.*", "10.*.*.*"],
  redirects: async () => [{ source: "/savings", destination: "/tabungan", permanent: true }],
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts"],
  },
  turbopack: {
    // Tanpa ini Next bisa salah menebak root kalau folder induk punya lockfile.
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
