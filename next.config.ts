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
    // English addresses from the first version of the site → Spanish routes (keeps old links working).
    const renamed: [string, string][] = [
      ["/about/beliefs", "/nosotros/creencias"], ["/about/leadership", "/nosotros/liderazgo"], ["/about/staff", "/nosotros/equipo"],
      ["/about/church-information", "/nosotros/informacion"], ["/about", "/nosotros"], ["/im-new", "/soy-nuevo"], ["/contact", "/contacto"],
      ["/prayer", "/oracion"], ["/ministries", "/ministerios"], ["/media/latest", "/medios/ultima-ensenanza"], ["/media/teachings", "/medios/ensenanzas"],
      ["/media/series", "/medios/series"], ["/media/live", "/medios/en-vivo"], ["/media/worship", "/medios/alabanza"], ["/media/resources", "/medios/recursos"],
      ["/media", "/medios"], ["/events/recurring", "/eventos/recurrentes"], ["/events/calendar", "/eventos/calendario"], ["/events", "/eventos"],
      ["/community/support", "/comunidad/apoyo"], ["/community/resources", "/comunidad/recursos"], ["/community", "/comunidad"],
      ["/serve/apply", "/servir/solicitud"], ["/serve", "/servir"], ["/missions/local-outreach", "/misiones/alcance-local"],
      ["/missions/compassion", "/misiones/compasion"], ["/missions/international", "/misiones/internacional"], ["/missions", "/misiones"],
      ["/give", "/ofrendar"], ["/search", "/buscar"], ["/privacy", "/privacidad"], ["/terms", "/terminos"], ["/accessibility", "/accesibilidad"],
    ];
    return [
      { source: "/admin", destination: "/admin/index.html", permanent: false },
      { source: "/teachings", destination: "/medios/ensenanzas", permanent: true },
      { source: "/en-vivo", destination: "/medios/en-vivo", permanent: true },
      { source: "/live", destination: "/medios/en-vivo", permanent: true },
      { source: "/visitar", destination: "/soy-nuevo", permanent: true },
      ...renamed.map(([from, to]) => ({ source: from, destination: to, permanent: true })),
      // Detail pages whose parent was renamed (slugs were also translated, so these land on the section index).
      ...["/ministries", "/media/teachings", "/media/series", "/events", "/serve"].map((from) => ({
        source: `${from}/:slug`,
        destination: renamed.find(([f]) => f === from)![1],
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
