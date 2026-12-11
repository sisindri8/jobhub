import './globals.css';
import type { Metadata, Viewport } from 'next';
import { SITE_URL } from '@/lib/utils';
import { getGoogleConfig } from '@/lib/data';
const base: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'JobHub — Jobs across India', template: '%s | JobHub' },
  description: 'Government, IT, fresher, remote and private jobs across India with official apply links.',
  openGraph: { type: 'website', siteName: 'JobHub', locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
};
// Verification tags are read from Admin → Settings (fallback: env vars) and rendered in <head> on every page.
export async function generateMetadata(): Promise<Metadata> {
  const g = await getGoogleConfig();
  const other: Record<string, string> = {};
  if (g.pub) other['google-adsense-account'] = g.pub; // needed for AdSense site review, even before ads are switched on
  return { ...base, verification: g.verification ? { google: g.verification } : undefined, other };
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#C2410C' };
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark');if(location.search.indexOf('adpreview=1')>-1)document.documentElement.classList.add('ad-preview')}catch(e){}`;
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
