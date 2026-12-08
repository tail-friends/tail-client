import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // shortcut: 도메인이 없어 Vercel 주소에서 API를 같은 주소로 전달해 쿠키가 가게 한다 (#62), 도메인·HTTPS가 생기면(#61) 지운다
  async rewrites() {
    const api = process.env.API_PROXY_URL;
    return api
      ? [{ source: "/api/v1/:path*", destination: `${api}/api/v1/:path*` }]
      : [];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
