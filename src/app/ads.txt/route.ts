import { getSettings, getGoogleConfig } from '@/lib/data';
export const revalidate = 300;
// Priority: custom "ads.txt content" from Admin → Settings → generated line from the publisher ID (settings, then ADSENSE_PUBLISHER_ID env).
// With nothing configured we return 404: an empty-but-present ads.txt can be read as "no authorised sellers" and block ads.
export async function GET() {
  const [s, g] = await Promise.all([getSettings(), getGoogleConfig()]);
  let body = (s.ads_txt || '').trim();
  if (!body && g.pub) body = `google.com, ${g.pub.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`;
  if (!body) return new Response('Not found\n', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return new Response(body + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}
