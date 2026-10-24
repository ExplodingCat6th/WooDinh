import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Silences a lockfile-ambiguity warning: the repo root also has a package.json/lockfile
  // (for build/build.mjs's own tiny dependency), separate from this app's.
  turbopack: { root: __dirname },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
  },
  // The CMS used to call Past Works "Projects" and had one Page wording screen; keep old
  // bookmarks and links working.
  async redirects() {
    return [
      { source: '/admin/projects', destination: '/admin/past-works', permanent: true },
      { source: '/admin/projects/:id', destination: '/admin/past-works/:id', permanent: true },
      { source: '/admin/wording', destination: '/admin/home', permanent: false },
    ];
  },
  experimental: {
    // Raw phone photos of finished pieces run several MB each — the 1MB server-action
    // default is too small for the lead/detail photo upload actions.
    serverActions: { bodySizeLimit: '15mb' },
  },
};

export default nextConfig;
