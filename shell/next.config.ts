import type { NextConfig } from "next";
import path from "node:path";

const GATEWAY = "http://127.0.0.1:4319";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: path.resolve(import.meta.dirname, ".."),
  typescript: { ignoreBuildErrors: true },
  reactStrictMode: false,
  async rewrites() {
    return {
      beforeFiles: [
        // Gateway keys — order matters: specific BEFORE any /desk catch-all.
        { source: "/desk/librarian/:path*", destination: `${GATEWAY}/:path*` },
        { source: "/librarian/:path*",      destination: `${GATEWAY}/:path*` },
        { source: "/desk/telemetry",        destination: `${GATEWAY}/telemetry` },
        { source: "/telemetry",             destination: `${GATEWAY}/telemetry` },
        // Next public/ does not auto-serve directory indexes: map both slash forms.
        { source: "/desk",  destination: "/desk/index.html" },
        { source: "/desk/", destination: "/desk/index.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
