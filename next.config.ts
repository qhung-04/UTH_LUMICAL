import type { NextConfig } from "next";

const NOINDEX_PREFIXES = [
  "/admin",
  "/api",
  "/checkout",
  "/custom-calendar",
  "/tai-khoan",
  "/manage",
  "/contribute",
  "/loi-chuc",
  "/scan",
  "/dang-nhap",
  "/dang-ky",
  "/quen-mat-khau",
  "/dat-lai-mat-khau",
];

const NOINDEX_HEADER = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

function privateHeaders(prefix: string) {
  const headers = [...NOINDEX_HEADER];
  if (prefix === "/quen-mat-khau" || prefix === "/dat-lai-mat-khau") {
    headers.push({ key: "Cache-Control", value: "no-store" });
  }
  if (prefix === "/dat-lai-mat-khau") {
    headers.push({ key: "Referrer-Policy", value: "no-referrer" });
  }
  return headers;
}

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.lichthietkelumical.com" }],
        destination: "https://lichthietkelumical.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return NOINDEX_PREFIXES.flatMap((prefix) => {
      const headers = privateHeaders(prefix);
      return [
        { source: prefix, headers },
        { source: prefix + "/:path*", headers },
      ];
    });
  },
  eslint: { ignoreDuringBuilds: true },
  devIndicators: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
      { protocol: "https", hostname: "api.dicebear.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.jsdelivr.net" },
      { protocol: "https", hostname: "img.vietqr.io" },
    ],
  },
};

export default nextConfig;
