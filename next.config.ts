import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
outputFileTracingIncludes: {
  "/blog": ["./content/blog/**/*"],
  "/blog/*": ["./content/blog/**/*"],
  "/sitemap.xml": ["./content/blog/**/*"],
},

  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [65, 75],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: "12mb" },
  },
  async redirects() {
    return [
      { source: "/collections/investment-properties", destination: "/collections/commercial-properties", permanent: true },
      { source: "/collections/penthouses", destination: "/properties?type=penthouse", permanent: true },
      { source: "/sell", destination: "/contact?type=sell", permanent: true },
      { source: "/saved", destination: "/properties", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
