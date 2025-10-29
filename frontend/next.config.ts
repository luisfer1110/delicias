import type { NextConfig } from "next";

// Lee la URL del backend desde variables de entorno.
// En desarrollo usa localhost:5001 por defecto.
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5001";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_BASE}/api/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${API_BASE}/uploads/:path*`,
      },
    ];
  },
  images: {
    // Configurar calidades permitidas para evitar advertencias de Next 16
    qualities: [80],
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "5001",
        pathname: "/uploads/**",
      },
      // Permitir imágenes desde el dominio configurado en producción
      ...(API_BASE.startsWith("http")
        ? [
            {
              protocol: API_BASE.split("://")[0] as "http" | "https",
              hostname: API_BASE.replace(/(^https?:\/\/)/, "")
                .replace(/:\\d+$/, "")
                .replace(/\/.*$/, ""),
              // Next Image no requiere puerto si está detrás de proxy (Passenger)
              pathname: "/uploads/**",
            },
          ]
        : []),
      // Permitir imágenes de Unsplash usadas como fallback en productos
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      // Permitir placeholders remotos si existen en datos (p.ej. via.placeholder.com)
      {
        protocol: "https",
        hostname: "via.placeholder.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
