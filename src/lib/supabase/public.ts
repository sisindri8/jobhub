import { createClient } from '@supabase/supabase-js';
// Cookie-less anon client for public pages (enables ISR). RLS limits it to public rows.
export const sb = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'anon', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (u: any, o: any) => fetch(u, { ...o, next: { revalidate: 60 } }) },
  });
