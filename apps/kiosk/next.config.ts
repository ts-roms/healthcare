import { join } from "node:path";
import type { NextConfig } from "next";

/**
 * Browser hardening for every response (docs/security-audit, VR-23). The kiosk is never embedded and needs no camera,
 * microphone or location, so those are switched off outright.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), fullscreen=(self)" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  // The self-hosted image build (infrastructure/self-host) sets NEXT_OUTPUT_STANDALONE=1: a self-contained server with
  // only the files it needs, traced from the workspace root. Unset (development, Railway) nothing changes.
  ...(process.env.NEXT_OUTPUT_STANDALONE === "1"
    ? {
        output: "standalone" as const,
        outputFileTracingRoot: join(__dirname, "../.."),
        // Source is never needed at runtime (the compiled app is in .next); a file read with a computed path (the user
        // manual) would otherwise pull the whole src folder into the image.
        outputFileTracingExcludes: { "*": ["./src/**/*"] },
      }
    : {}),
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  transpilePackages: ["@healthcare/ui"],
};

export default nextConfig;
