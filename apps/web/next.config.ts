import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@bookverse/config",
    "@bookverse/shared",
    "@bookverse/validation",
    "@bookverse/api",
  ],
};

export default nextConfig;
