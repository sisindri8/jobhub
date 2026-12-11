<<<<<<< HEAD
# JobHub — job discovery platform (Next.js 14 + Supabase)

Free-tier friendly: Supabase (free) + Vercel/Render (free). No service-role key is used anywhere; all admin writes go through your logged-in session and are enforced by Postgres Row Level Security.

## 1. Setup (about 10 minutes)
1. Create a Supabase project. In **SQL Editor**, run `supabase/migrations/001_init.sql` (creates tables, RLS policies, image bucket, 25 categories, homepage sections, ad slots, settings. No fake jobs), then `supabase/migrations/002_seed_pages_and_articles.sql` (contact-message table, Google/AdSense settings, About / Privacy Policy / Terms / Disclaimer pages and 6 career articles).
2. **Authentication → Users → Add user** (your email + password). Copy the user's UUID.
3. In SQL Editor: `insert into admins (user_id, role) values ('YOUR-UUID', 'admin');`
4. `cp .env.example .env.local` and fill the Supabase URL + **anon** key (Project Settings → API) and `NEXT_PUBLIC_SITE_URL`.
5. `npm install && npm run dev` → http://localhost:3000, admin at `/admin`.
6. Admin → Settings: fill **Contact email** (shown on `/contact`). Review the seeded pages in Admin → Custom pages and edit them if your site name or practices differ.
7. Admin → Companies → add companies, then Jobs → New job. Contact-form messages appear in Admin → Contact messages.

## 2. Deploy
- **Vercel**: import the repo, add the 3 env vars, deploy.
- **Render**: Web Service, build `npm install && npm run build`, start `npm start`, same env vars.
Set `NEXT_PUBLIC_SITE_URL` to your real https domain (used for canonicals, sitemap, robots, JSON-LD, share links). The build prints a warning if it is missing or localhost.

## 3. Auto-expire jobs
Public pages already hide jobs past their deadline. To also flip status to `expired` daily, run once in SQL editor (Database → Extensions → enable `pg_cron`):
`select cron.schedule('expire-jobs','5 0 * * *','select expire_jobs()');`
Expired jobs stay viewable (marked closed, no JobPosting structured data, no Apply button).

## 4. Google Search Console & AdSense (all admin-controlled)
**Search Console:** add a *URL-prefix* property for your live domain → choose *HTML tag* → paste the `content` value (or the whole tag) into Admin → Settings → *Google Search Console verification* → Save → wait ~5 min → click Verify. Then submit `https://YOUR-DOMAIN/sitemap.xml` under Sitemaps.

**AdSense:**
1. Publish real content first (jobs + the seeded pages/articles). Add your site in AdSense.
2. Admin → Settings: paste the publisher ID (`ca-pub-…`). This immediately adds `<meta name="google-adsense-account">` to every page and serves `/ads.txt` as `google.com, pub-…, DIRECT, f08c47fec0942fa0` (or your custom ads.txt text).
3. Tick **AdSense enabled** when you request review — this loads `adsbygoogle.js` on public pages only (never `/admin`). No ad boxes appear yet.
4. After approval: Admin → Ad slots → paste each ad-unit slot ID (digits), tick Enabled.
5. Preview positions by appending `?adpreview=1` to any URL.

An ad slot renders only when AdSense is enabled, a valid publisher ID exists, and the slot has an ID. Otherwise it takes zero space with no placeholder text. Units Google leaves unfilled collapse automatically. Unticking *AdSense enabled* removes the script and every ad at once. With no publisher ID, `/ads.txt` returns 404 (an empty ads.txt could block ads).

## 5. What was verified
- `tsc --noEmit` clean and `next build` succeeds (all routes compile, including `/contact`). Both migrations parse with the Postgres parser.
- NOT yet tested against a live Supabase project or in a browser. Run through section 1, then create a job and check: publish → appears on home/list/detail; draft → hidden; past deadline → hidden from lists; sitemap lists it; apply link opens the official URL.

## 6. Implemented
Public: homepage built from DB sections, hero search, category/company/article/custom pages, search + 9 filters + sort + chips + pagination + recent searches, job cards (save / WhatsApp / copy link), full job detail (overview, rich description, dates timeline, eligibility checker, apply guide, FAQ, related, recently viewed, report form, deadline countdown, reading progress, print/PDF, sticky Apply on mobile + desktop sidebar), dark/light theme, skeleton loaders, empty/error/404 states, JobPosting + Breadcrumb JSON-LD, sitemap.xml, robots.txt, ads.txt, newsletter signup, contact page + form, Article JSON-LD, seeded trust pages and career articles.
Admin: auth + roles (admin/editor), dashboard with stats, charts and activity, CRUD for jobs (draft/publish/schedule/feature/verify/duplicate/bulk/preview), categories (with subcategories), companies, articles, custom pages, homepage builder (enable/order/layout/count/category), ad slot manager, settings (AdSense, ads.txt, announcement bar, footer), reported jobs, subscribers, team roles, audit log, image upload (PNG/JPG/WebP ≤ 2 MB).

## 7. Known limitations (honest list)
- Rich text is an HTML textarea with a mini toolbar + server-side sanitizing, not a WYSIWYG editor.
- Saved jobs, recent jobs and search history live in the browser (localStorage); there are no user accounts.
- Newsletter emails and job alerts are collected but **not sent** (needs an email provider).
- Job comparison, per-user recommendations, share/click analytics, SEO manager screen, menu/logo/brand-color editor and a true PDF generator (uses browser “Save as PDF”) are not built. Per-job SEO title/description, slugs and canonical URLs are.
- Admin preview is a simplified view. Scheduled publishing goes live within ~60 s of the set time (page cache).
- Rate limiting relies on Supabase Auth limits for login; public report/subscribe forms have a honeypot and DB length checks but no IP throttle.
- Page views are counted once per browser session per job; not bot-filtered. Do not click your own ads.
=======
# jobhub
>>>>>>> e99fb5be44763d6e920ec39310874278f96dc27a
