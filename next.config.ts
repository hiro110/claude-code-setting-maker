import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Cloudflare Pages対応
  images: {
    unoptimized: true,
  },
  // Edge Runtime使用（Cloudflare Workers互換）
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
}

export default nextConfig
