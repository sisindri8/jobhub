import { getAdSlots, getGoogleConfig } from '@/lib/data';
import AdUnit from './AdUnit';
import { cx } from '@/lib/utils';
// Server component: renders a managed ad slot only when ALL of these hold:
//   Admin → Settings → "AdSense enabled" is ticked, a valid publisher ID exists, and the slot is enabled with a numeric slot ID.
// Otherwise it renders a zero-size hidden marker (no space, no text) that only becomes visible with ?adpreview=1.
export default async function AdSlot({ slot, className }: { slot: string; className?: string }) {
  const [slots, g] = await Promise.all([getAdSlots(), getGoogleConfig()]);
  const a = slots[slot]; if (!a) return null;
  const live = g.adsEnabled && a.enabled && /^\d+$/.test(a.ad_slot_id || '');
  if (!live) return <div data-ad-slot={slot} className="ad-off" aria-hidden />;
  const dev = cx(a.device === 'desktop' && 'hidden md:block', a.device === 'mobile' && 'md:hidden');
  return (
    <aside data-ad-slot={slot} aria-label="Advertisement" className={cx('my-8 clear-both', dev, className)}>
      <p className="mb-1 text-center text-[10px] font-semibold uppercase tracking-widest text-muted">Advertisement</p>
      <div style={{ minHeight: a.min_height }} className="overflow-hidden rounded-xl">
        <AdUnit client={g.pub} slot={a.ad_slot_id} format={a.format} />
      </div>
    </aside>
  );
}
