import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle (used by the Docker image / VPS deployment)
  output: 'standalone',
  // Minimal config for Render deployment
  images: {
    unoptimized: true,
  },
  staticPageGenerationTimeout: 300,
  productionBrowserSourceMaps: false,
  
  // Empty turbopack config to silence warning
  turbopack: {},
};

export default nextConfig;

