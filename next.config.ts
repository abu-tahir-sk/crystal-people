import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The project sits beside other apps with their own lockfiles.
  outputFileTracingRoot: process.cwd(),
  experimental: {
    serverActions: { bodySizeLimit: "1mb" },
  },
};

export default nextConfig;
