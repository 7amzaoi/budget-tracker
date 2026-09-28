import type { NextConfig } from "next";

// Baseline security headers. Deliberately no Content-Security-Policy yet:
// a strict CSP needs per-request nonces for Next's inline scripts and would
// break silently in production, so it wants a tested rollout of its own.
const securityHeaders = [
  // Clickjacking: the app is never meant to be framed.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  // HTTPS only. Vercel serves HTTPS, so this is safe to pin.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
