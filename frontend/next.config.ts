import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle (used by the Docker image / VPS deployment)
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  // Minimal config for Render deployment
  images: {
    unoptimized: true,
  },
  staticPageGenerationTimeout: 300,
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'date-fns'],
  },
  // Single-host deployment: the NestJS API runs beside Next on an internal port.
  async rewrites() {
    const backend = process.env.BACKEND_URL || 'http://127.0.0.1:3001';
    return [{ source: '/socket.io/:path*', destination: `${backend}/socket.io/:path*` }];
  },
  async headers() {
    const security = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ];
    return [
      { source: '/:path*', headers: security },
      {
        source: '/:all*(svg|png|jpg|jpeg|webp|ico|woff2)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/sw.js',
        headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }],
      },
    ];
  },
  productionBrowserSourceMaps: false,
  
  // Empty turbopack config to silence warning
  turbopack: {},
};

export default nextConfig;

