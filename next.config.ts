import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy for the public site. Third-party origins are
 * limited to the integrations the site actually uses: YouTube (privacy-
 * enhanced embeds), Google Maps embed, and Cloudflare Turnstile.
 * /admin (Decap CMS) gets its own, looser policy below.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval'" : ""} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com https://img.youtube.com",
  "font-src 'self' data:",
  "media-src 'self' https:",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://www.google.com https://challenges.cloudflare.com",
  "connect-src 'self' https://challenges.cloudflare.com",
  "form-action 'self'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920],
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  async headers() {
    return [
      {
        source: "/((?!admin).*)",
        headers: [...securityHeaders, { key: "Content-Security-Policy", value: csp }],
      },
      { source: "/admin/:path*", headers: securityHeaders },
    ];
  },
  async redirects() {
    return [
      { source: "/admin", destination: "/admin/index.html", permanent: false },
      { source: "/teachings", destination: "/media/teachings", permanent: true },
      { source: "/live", destination: "/media/live", permanent: true },
      { source: "/visit", destination: "/im-new", permanent: true },
    ];
  },
};

export default nextConfig;
