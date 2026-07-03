import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@tetherto/wdk",
    "@tetherto/wdk-wallet-evm",
    "@tetherto/wdk-wallet",
    "@tetherto/wdk-failover-provider",
  ],
  turbopack: {
    resolveAlias: {
      "sodium-native": "sodium-javascript",
    },
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "sodium-native": "sodium-javascript",
    };

    return config;
  },
};

export default nextConfig;
