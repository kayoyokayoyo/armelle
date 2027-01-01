import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

function computeFileHash(relativePath: string): string {
  try {
    const content = readFileSync(path.join(process.cwd(), relativePath));
    return createHash("sha256").update(content).digest("hex").slice(0, 12);
  } catch {
    return process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) || "1";
  }
}

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_OG_IMAGE_VERSION: computeFileHash("public/images/hero-architecture.jpg"),
  },
  images: {
    formats: ["image/avif", "image/webp"],
    unoptimized: false,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
