-- JobHub schema. Run in Supabase SQL editor (or `supabase db push`).
create extension if not exists pg_trgm;
create extension if not exists pgcrypto;

-- ===== roles =====
create table admins (
  user_id uuid primary key references auth.users on delete cascade,
  role text not null default 'editor' check (role in ('admin','editor')),
  created_at timestamptz not null default now()
);
create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from admins where user_id = auth.uid() and role = 'admin') $$;
create function is_editor() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from admins where user_id = auth.uid()) $$;

create function touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;

-- ===== content tables =====
create table categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references categories on delete set null,
  name text not null, slug text not null unique,
  description text, icon text, image_url text,
  is_featured boolean not null default false, sort_order int not null default 0,
  seo_title text, seo_description text,
  created_at timestamptz not null default now()
);
create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique,
  logo_url text, description text, website text, careers_url text, industry text, headquarters text,
  is_popular boolean not null default false,
  created_at timestamptz not null default now()
);
create table jobs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  company_id uuid references companies on delete set null,
  category_id uuid references categories on delete set null,
  sector text not null default 'private' check (sector in ('government','private','international')),
  description text, responsibilities text, qualifications text,
  skills text[] not null default '{}', preferred_skills text[] not null default '{}',
  education_level text check (education_level in ('10th','12th','ITI','Diploma','Graduate','Postgraduate','Any')) default 'Any',
  experience text, min_experience_years int not null default 0, is_fresher boolean not null default false,
  min_age int, max_age int,
  salary_min int, salary_max int, salary_period text not null default 'year' check (salary_period in ('year','month')),
  salary_annual_max int, show_salary boolean not null default true,
  location text, state text, city text,
  work_mode text not null default 'onsite' check (work_mode in ('onsite','remote','hybrid')),
  employment_type text not null default 'full-time' check (employment_type in ('full-time','part-time','internship','contract','apprenticeship','freelance')),
  vacancies int, department text, benefits text,
  notification_date date, opening_date date, deadline date, exam_date date, interview_date date,
  notification_url text, apply_url text not null,
  selection_process text, documents_required text, how_to_apply text,
  featured_image text, seo_title text, seo_description text,
  related_job_ids uuid[] not null default '{}', faq jsonb not null default '[]',
  status text not null default 'draft' check (status in ('draft','published','expired')),
  publish_at timestamptz,
  is_featured boolean not null default false, is_verified boolean not null default false, is_walkin boolean not null default false,
  views int not null default 0, search_text text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint apply_url_https check (apply_url ~* '^https?://')
);
create trigger jobs_touch before update on jobs for each row execute function touch_updated_at();
create index jobs_status_created on jobs (status, created_at desc);
create index jobs_category on jobs (category_id);
create index jobs_company on jobs (company_id);
create index jobs_deadline on jobs (deadline);
create index jobs_views on jobs (views desc);
create index jobs_search_trgm on jobs using gin (search_text gin_trgm_ops);

create table articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, title text not null, excerpt text, body text, cover_url text, tag text,
  status text not null default 'draft' check (status in ('draft','published')),
  seo_title text, seo_description text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create trigger articles_touch before update on articles for each row execute function touch_updated_at();
create table pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, title text not null, body text,
  status text not null default 'published' check (status in ('draft','published')),
  seo_title text, seo_description text, created_at timestamptz not null default now()
);
create table site_settings (key text primary key, value text not null default '');
create table ad_slots (
  id uuid primary key default gen_random_uuid(),
  key text not null unique, label text not null, placement text,
  enabled boolean not null default false,
  device text not null default 'all' check (device in ('all','desktop','mobile')),
  ad_slot_id text, format text not null default 'auto', min_height int not null default 250,
  sort_order int not null default 0
);
create table homepage_sections (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('categories','jobs','companies','articles','newsletter')),
  source text check (source in ('latest','popular','government','private','it','fresher','remote','internship','walkin','updated','featured','international')),
  title text not null, subtitle text,
  enabled boolean not null default true, sort_order int not null default 0,
  layout text not null default 'grid' check (layout in ('grid','list','scroll')),
  item_limit int not null default 6 check (item_limit between 1 and 24),
  category_id uuid references categories on delete set null
);
create table job_reports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs on delete cascade,
  reason text not null check (char_length(reason) between 1 and 100),
  details text check (char_length(details) <= 1000),
  resolved boolean not null default false, created_at timestamptz not null default now()
);
create table newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  created_at timestamptz not null default now()
);
create table activity_logs (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete set null,
  action text not null, resource text not null, record_id text, created_at timestamptz not null default now()
);

-- view counter (anonymous callers may only increment published jobs)
create function increment_job_views(p_id uuid) returns void language sql security definer set search_path=public as
$$ update jobs set views = views + 1 where id = p_id and status = 'published' $$;
grant execute on function increment_job_views(uuid) to anon, authenticated;

-- auto-expire (schedule daily with pg_cron, see README)
create function expire_jobs() returns void language sql security definer set search_path=public as
$$ update jobs set status = 'expired' where status = 'published' and deadline is not null and deadline < current_date $$;

-- ===== Row Level Security =====
alter table admins enable row level security;
alter table categories enable row level security;
alter table companies enable row level security;
alter table jobs enable row level security;
alter table articles enable row level security;
alter table pages enable row level security;
alter table site_settings enable row level security;
alter table ad_slots enable row level security;
alter table homepage_sections enable row level security;
alter table job_reports enable row level security;
alter table newsletter_subscribers enable row level security;
alter table activity_logs enable row level security;

create policy admins_self on admins for select using (user_id = auth.uid() or is_admin());
create policy admins_manage on admins for all using (is_admin()) with check (is_admin());

-- public read, editor write
create policy cat_read on categories for select using (true);
create policy cat_write on categories for all using (is_editor()) with check (is_editor());
create policy co_read on companies for select using (true);
create policy co_write on companies for all using (is_editor()) with check (is_editor());
create policy jobs_read on jobs for select using ((status in ('published','expired') and (publish_at is null or publish_at <= now())) or is_editor());
create policy jobs_write on jobs for all using (is_editor()) with check (is_editor());
create policy art_read on articles for select using (status = 'published' or is_editor());
create policy art_write on articles for all using (is_editor()) with check (is_editor());
create policy pages_read on pages for select using (status = 'published' or is_editor());
create policy pages_write on pages for all using (is_editor()) with check (is_editor());
-- admin-only configuration
create policy set_read on site_settings for select using (true);
create policy set_write on site_settings for all using (is_admin()) with check (is_admin());
create policy ads_read on ad_slots for select using (true);
create policy ads_write on ad_slots for all using (is_admin()) with check (is_admin());
create policy hs_read on homepage_sections for select using (true);
create policy hs_write on homepage_sections for all using (is_admin()) with check (is_admin());
-- engagement
create policy rep_insert on job_reports for insert with check (true);
create policy rep_manage on job_reports for all using (is_editor()) with check (is_editor());
create policy nl_insert on newsletter_subscribers for insert with check (true);
create policy nl_manage on newsletter_subscribers for all using (is_editor()) with check (is_editor());
create policy log_insert on activity_logs for insert with check (is_editor() and user_id = auth.uid());
create policy log_read on activity_logs for select using (is_admin());

-- ===== storage (images only, 2 MB, no SVG) =====
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media','media',true,2097152,array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;
create policy media_read on storage.objects for select using (bucket_id = 'media');
create policy media_ins on storage.objects for insert with check (bucket_id = 'media' and is_editor());
create policy media_upd on storage.objects for update using (bucket_id = 'media' and is_editor());
create policy media_del on storage.objects for delete using (bucket_id = 'media' and is_editor());

-- ===== configuration seeds (no fake jobs) =====
insert into categories (name, slug, icon, sort_order, is_featured) values
('Government Jobs','government-jobs','🏛️',1,true),('IT & Software Jobs','it-software-jobs','💻',2,true),
('Private Corporate Jobs','private-corporate-jobs','🏢',3,false),('Fresher Jobs','fresher-jobs','🎓',4,true),
('Work From Home Jobs','work-from-home-jobs','🏠',5,true),('Internship Opportunities','internships','🧑‍🎓',6,true),
('Banking & Finance','banking-finance','🏦',7,true),('Healthcare','healthcare','🩺',8,false),
('Teaching & Education','teaching-education','📚',9,false),('BPO & Customer Support','bpo-customer-support','🎧',10,false),
('Sales & Marketing','sales-marketing','📣',11,false),('Manufacturing & Industrial','manufacturing-industrial','🏭',12,false),
('Skilled & Blue-Collar Jobs','skilled-blue-collar','🛠️',13,false),('Apprenticeships','apprenticeships','🔧',14,false),
('International Jobs','international-jobs','🌍',15,false),('Logistics & Supply Chain','logistics-supply-chain','🚚',16,false),
('Automobile & Engineering','automobile-engineering','🚗',17,false),('Aviation & Airport Jobs','aviation-airport','✈️',18,false),
('Hospitality & Tourism','hospitality-tourism','🏨',19,false),('Retail & E-commerce','retail-ecommerce','🛍️',20,false),
('Agriculture & Agritech','agriculture-agritech','🌾',21,false),('Media & Entertainment','media-entertainment','🎬',22,false),
('Construction & Real Estate','construction-real-estate','🏗️',23,false),('Telecom & Networking','telecom-networking','📡',24,false),
('Part-Time & Freelance Jobs','part-time-freelance','⏱️',25,false);

insert into homepage_sections (type, source, title, subtitle, sort_order, layout, item_limit) values
('categories',null,'Browse by category','Find roles across 25 sectors',1,'grid',12),
('jobs','latest','Latest job notifications','Freshly published openings',2,'grid',6),
('jobs','popular','Most popular jobs','What other candidates are reading',3,'list',6),
('jobs','government','Government job opportunities','Official recruitment notifications',4,'grid',6),
('jobs','private','Private company hiring','Corporate and startup openings',5,'grid',6),
('jobs','it','IT & software opportunities','Engineering, data and product roles',6,'scroll',8),
('jobs','fresher','Fresher-friendly jobs','No experience required',7,'grid',6),
('jobs','remote','Work-from-home opportunities','Remote-first roles',8,'grid',6),
('jobs','internship','Internship opportunities','Learn while you earn',9,'grid',6),
('jobs','walkin','Walk-in interviews','Show up and interview',10,'list',6),
('jobs','updated','Recently updated jobs','Deadlines and details changed lately',11,'list',6),
('companies',null,'Popular companies','Employers hiring now',12,'scroll',12),
('jobs','featured','Recommended jobs','Hand-picked by our editors',13,'grid',6),
('articles',null,'Career tips & resources','Guides to prepare and apply',14,'grid',3),
('newsletter',null,'Get job alerts','New openings in your inbox',15,'grid',1);

insert into ad_slots (key,label,placement,device,min_height,sort_order) values
('home_top','Homepage top','Below the hero search','all',120,1),
('home_between','Between homepage sections','After every 3rd homepage section','all',250,2),
('listing_inline','Job listing inline','After every 6 job cards in listings','all',250,3),
('job_in_description','Inside job description','Between overview and description','all',250,4),
('job_between_sections','Between job sections','After important dates','all',250,5),
('job_after_eligibility','After eligibility checker','Below the eligibility checker','all',250,6),
('job_before_guide','Before application guide','Above How to apply','all',250,7),
('job_after_guide','After application guide','Below How to apply (kept away from Apply button)','all',250,8),
('job_related','Between related jobs','Above related opportunities','all',250,9),
('sidebar','Sidebar','Right sidebar on desktop','desktop',600,10),
('mobile_inline','Mobile in-article','Extra mobile placement in job description','mobile',250,11);

insert into site_settings (key,value) values
('site_name','JobHub'),('tagline','Discover jobs across India'),
('announcement',''),('adsense_publisher_id',''),('ads_txt',''),
('footer_text','Job information is compiled from official sources. Always verify on the official website before applying.'),
('contact_email',''),('social_twitter',''),('social_telegram',''),('social_whatsapp','');
