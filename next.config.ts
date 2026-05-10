import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
  },
  // if I don't comment, no image will come to see
  // {
  //   key: "Content-Security-Policy",
  //   value:
  //     "default-src 'self'; img-src 'self' data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https:; frame-ancestors 'none';",
  // },
];

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.101"],

  devIndicators: {
    position: "bottom-right",
  },

  experimental: {
    middlewareClientMaxBodySize: 100 * 1024 * 1024, // 100MB
    serverActions: {
      bodySizeLimit: '100mb', // or '100mb'
    },
  },

  images: {
    loader: "default",
    unoptimized: true,
  },

  reactCompiler: true,
  sassOptions: {
    includePaths: ["styles"],
    additionalData: `@use "@/styles/variables" as *;`,
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;