/** @type {import('next').NextConfig} */
// Build-time guard: canonicals, sitemap, robots and JSON-LD all use NEXT_PUBLIC_SITE_URL.
if (process.env.NODE_ENV === 'production' && (!process.env.NEXT_PUBLIC_SITE_URL || /localhost|127\.0\.0\.1/.test(process.env.NEXT_PUBLIC_SITE_URL)))
  console.warn('\n⚠️  NEXT_PUBLIC_SITE_URL is missing or points to localhost. Set it to your live https:// domain before deploying, or Google will see wrong canonical and sitemap URLs.\n');
const supa = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : 'example.supabase.co';
module.exports = {
  images: { remotePatterns: [{ protocol: 'https', hostname: supa }] },
  poweredByHeader: false,
  // Friendly URLs for trust pages (the canonical URLs stay /p/… and /contact).
  async redirects() {
    return [
      { source: '/about', destination: '/p/about', permanent: true },
      { source: '/privacy-policy', destination: '/p/privacy-policy', permanent: true },
      { source: '/privacy', destination: '/p/privacy-policy', permanent: true },
      { source: '/terms', destination: '/p/terms', permanent: true },
      { source: '/disclaimer', destination: '/p/disclaimer', permanent: true },
      { source: '/p/contact', destination: '/contact', permanent: true },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    ]}];
  },
};
