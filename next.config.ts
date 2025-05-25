import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["utfs.io"],
  },
  experimental: {
    serverActions: {
      bodySizeLimit:"100mb",
      // allowedOrigins: ['localhost:3000', 'https://l56pbr2l-3000.asse.devtunnels.ms']
    },
  },
};

module.exports = nextConfig;
