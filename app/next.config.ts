import type { NextConfig } from "next";
import { URL } from "url";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: "letsbonk.fun",
      },
    ],
  },
};

export default nextConfig;
