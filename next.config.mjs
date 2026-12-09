/** @type {import('next').NextConfig} */

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.lakecement.co.tz';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
];

const nextConfig = {
  output: 'standalone',

  images: {
    // Every image on the site is served from /public. Only our own hosts are
    // allowed through the optimizer, so it cannot be used to proxy (and bill
    // us for) images from arbitrary websites.
    remotePatterns: [
      { protocol: 'https', hostname: 'www.lakecement.co.tz' },
      { protocol: 'https', hostname: 'lakecement.co.tz' },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },

  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        source: '/:dir(images|PDF|docs)/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
      },
    ];
  },

  async redirects() {
    return [
      // /about and /about/about-us used to be two near-identical pages; the
      // bilingual /about/about-us is the one About page now.
      { source: '/about', destination: '/about/about-us', permanent: true },
    ];
  },

  compress: true,

  experimental: {
    optimizeCss: true,
    scrollRestoration: true,
  },

  env: {
    NEXT_PUBLIC_SITE_URL: SITE_URL,
  },

  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
