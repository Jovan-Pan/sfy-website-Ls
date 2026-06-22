import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  images: {
    unoptimized: true,
  },
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],
  allowedDevOrigins: [
    "127.0.0.1",
    "preview-chat-c4d13a02-843f-4932-9e32-a9082b8b8a33.space-z.ai",
    "preview-c4d13a02-843f-4932-9e32-a9082b8b8a33.space-z.ai",
  ],
};

export default nextConfig;
