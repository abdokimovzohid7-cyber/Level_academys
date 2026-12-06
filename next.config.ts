import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Keep Next.js image optimization enabled for responsive, compressed delivery.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

export default nextConfig;
