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
  rewrites: async () => {
    return [
      {
        source: "/api/rpc",
        destination: "https://rpc.letsbonkchess.fun",
      },
    ];
  },
};

export default nextConfig;
