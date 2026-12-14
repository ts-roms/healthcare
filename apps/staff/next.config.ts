import { join } from "node:path";
import type { NextConfig } from "next";

/**
 * Browser hardening for every response (docs/security-audit, VR-23). No script-src policy is set: Next.js writes inline
 * scripts a strict one would block; the directives below do not depend on them. Camera and microphone stay available to
 * the app itself (video consultations, QR scanning).
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(), payment=()" },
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
  transpilePackages: ["@healthcare/ui", "@healthcare/domain", "@healthcare/voice"],
  experimental: {
    // Policy for `next upgrade --agent` and the upgrade reminders of `next dev` / `next build`: security advisories only
    // (also the default; set explicitly by the 16.4.3 → 16.4.6 security upgrade).
    agentUpgrade: "security",
    // Signed consent forms (≤ 10 MB, lib/consent-form.ts) are uploaded through a server action,
    // which passes the proxy first. Both limits leave room for multipart overhead.
    serverActions: { bodySizeLimit: "12mb" },
    proxyClientMaxBodySize: "12mb",
  },
};

export default nextConfig;
