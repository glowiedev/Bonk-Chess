import type { NextConfig } from "next";
import { URL } from "url";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: "letsbonk.fun",
      },
      {
        hostname: "unavatar.io",
      },
    ],
  },
};

export default nextConfig;
