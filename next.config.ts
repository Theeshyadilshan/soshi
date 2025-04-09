import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["utfs.io"],
  },
  experimental: {
    serverActions: {
      bodySizeLimit:"100mb",
    },
  },
};

module.exports = nextConfig;
