'use client';
import { useState } from 'react';
import { browserClient } from '@/lib/supabase/client';
export default function ImageField({ name, label, value }: { name: string; label: string; value?: string }) {
  const [url, setUrl] = useState(value || ''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  async function up(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return; setErr('');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) return setErr('PNG, JPG or WebP only');
    if (f.size > 2 * 1024 * 1024) return setErr('Max 2 MB');
    setBusy(true); const db = browserClient(); const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${f.type.split('/')[1].replace('jpeg', 'jpg')}`;
    const { error } = await db.storage.from('media').upload(path, f, { contentType: f.type, upsert: false });
    setBusy(false); if (error) return setErr(error.message);
    setUrl(db.storage.from('media').getPublicUrl(path).data.publicUrl);
  }
  return (<div><span className="label">{label}</span><input type="hidden" name={name} value={url} />
    <div className="flex items-center gap-3">{url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={url} alt="" className="h-14 w-14 rounded-lg border border-line object-contain" />}
      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={up} className="text-sm" aria-label={label} />{url && <button type="button" onClick={() => setUrl('')} className="text-xs text-red-500 underline">Remove</button>}</div>
    {busy && <p className="text-xs text-muted">Uploading…</p>}{err && <p className="text-xs text-red-500">{err}</p>}</div>);
}
