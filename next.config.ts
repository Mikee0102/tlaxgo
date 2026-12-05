import type { NextConfig } from "next";

// El service worker es public/sw.js (escrito a mano) y se registra en
// components/pwa/ServiceWorkerRegister.tsx, así que no hace falta next-pwa.
const nextConfig: NextConfig = {
  reactCompiler: true,

  turbopack: {
    root: process.cwd(),
  },

  allowedDevOrigins: ["192.168.56.1", "localhost:3000"],
};

export default nextConfig;
