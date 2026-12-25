import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  turbopack: {
    root: process.cwd(),
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', destination: '/utility', has: [{ type: 'host', value: 'open.firstmovernyc.com' }] },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      { source: '/privacy', destination: '/privacy.html', permanent: true },
      { source: '/open-house-map', destination: '/map', permanent: true },
      { source: '/open/landing', destination: '/', permanent: true },
      { source: '/open/:path+', destination: '/:path+', permanent: true },
    ];
  },
};

export default nextConfig;
