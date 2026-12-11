'use client';
import { useEffect, useRef } from 'react';
// Pushes one AdSense unit. If Google returns no ad ("unfilled"), the surrounding <aside> is hidden so no blank gap remains.
export default function AdUnit({ client, slot, format }: { client: string; slot: string; format: string }) {
  const done = useRef(false); const ref = useRef<HTMLModElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const collapse = () => { if (el.getAttribute('data-ad-status') === 'unfilled') { const box = el.closest('aside[data-ad-slot]') as HTMLElement | null; if (box) box.style.display = 'none'; } };
    const mo = new MutationObserver(collapse); mo.observe(el, { attributes: true, attributeFilter: ['data-ad-status'] });
    if (!done.current) { done.current = true; try { ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({}); } catch {} }
    return () => mo.disconnect();
  }, []);
  return <ins ref={ref} className="adsbygoogle" style={{ display: 'block' }} data-ad-client={client} data-ad-slot={slot}
    data-ad-format={format || 'auto'} data-full-width-responsive="true" />;
}
