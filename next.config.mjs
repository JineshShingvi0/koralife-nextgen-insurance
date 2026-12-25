// Ensure NextAuth never receives an empty-string URL during build/prerender (e.g. on Render)
const resolvedNextAuthUrl =
  process.env.NEXTAUTH_URL?.trim() ||
  process.env.RENDER_EXTERNAL_URL?.trim() ||
  "http://localhost:3000";

process.env.NEXTAUTH_URL = resolvedNextAuthUrl;

if (!process.env.NEXTAUTH_URL_INTERNAL?.trim()) {
  delete process.env.NEXTAUTH_URL_INTERNAL;
}
if (!process.env.VERCEL_URL?.trim()) {
  delete process.env.VERCEL_URL;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["node:sqlite"],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = [...(config.externals || []), "node:sqlite"];
    }
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: '*.googleusercontent.com',
      },
    ],
  },
};

export default nextConfig;
