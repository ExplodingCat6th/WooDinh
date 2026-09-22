import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
  },
  experimental: {
    // Raw phone photos of finished pieces run several MB each — the 1MB server-action
    // default is too small for the lead/detail photo upload actions.
    serverActions: { bodySizeLimit: '15mb' },
  },
};

export default nextConfig;
