import Script from 'next/script';
import { getSettings, getCategories, getGoogleConfig } from '@/lib/data';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
export const revalidate = 60;
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, cats, g] = await Promise.all([getSettings(), getCategories(), getGoogleConfig()]);
  // AdSense script loads only on public pages (never /admin) and only when Admin → Settings → "AdSense enabled" is ticked.
  return (
    <>
      {g.adsEnabled && (
        <Script id="adsbygoogle-init" async strategy="afterInteractive" crossOrigin="anonymous" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${g.pub}`} />
      )}
      {s.announcement && <div className="bg-ink px-4 py-2 text-center text-xs font-medium text-bg">{s.announcement}</div>}
      <Header name={s.site_name || 'JobHub'} cats={cats.filter((c: any) => c.is_featured).slice(0, 6)} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer s={s} cats={cats.slice(0, 8)} />
    </>
  );
}
