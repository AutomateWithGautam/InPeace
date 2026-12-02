// Security headers for every route. No CSP yet: Cashfree, Calendly and Crisp load
// third-party scripts/frames, so a CSP needs testing against each before it's enforced.
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // All images are served from /public; no third-party image hosts are allowed.
  images: {
    remotePatterns: [],
  },
};

module.exports = nextConfig;
