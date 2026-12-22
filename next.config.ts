import type { NextConfig } from "next";

/** Sent with every response. None of them change how the site looks or works. */
const securityHeaders = [
  // Other sites can't load this one inside a frame (stops click-hijacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // Browsers must trust the file type the server states.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see only the domain a visitor came from, not the full address.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site never asks for these, so nothing embedded in it can either.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
