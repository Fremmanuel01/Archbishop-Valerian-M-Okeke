import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { withPayload } from "@payloadcms/next/withPayload";
import { LEGACY_REDIRECTS } from "./src/legacy-redirects";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  // The SQLite driver loads its native binary by a computed name, which
  // Next's file tracing cannot see.
  outputFileTracingIncludes: {
    "**/*": [
      "./node_modules/@libsql/**/*",
      "./node_modules/libsql/**/*",
      "./node_modules/@neon-rs/**/*",
      "./node_modules/detect-libc/**/*",
    ],
  },
  turbopack: {
    root: rootDir,
  },
  images: {
    remotePatterns: [
      new URL("https://res.cloudinary.com/dz2jhmos1/image/upload/**"),
      new URL("https://i.ytimg.com/vi/**"),
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/**",
      },
      // Photographs from the Archbishop's Facebook page (Recent Events).
      {
        protocol: "https",
        hostname: "*.fbcdn.net",
        pathname: "/**",
      },
    ],
    qualities: [70, 75, 92],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
    ];
  },
  async redirects() {
    return LEGACY_REDIRECTS;
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
