create extension if not exists pgcrypto;

create table public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.site_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;

create table public.site_content (
  id text primary key,
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  updated_at timestamptz not null default now()
);

create table public.work_photos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  image_path text not null unique,
  image_url text not null,
  created_at timestamptz not null default now()
);

create table public.customer_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 1 and 40),
  email text check (email is null or char_length(email) <= 254),
  service text not null check (char_length(service) between 1 and 120),
  location text check (location is null or char_length(location) <= 120),
  message text not null check (char_length(message) between 1 and 3000),
  created_at timestamptz not null default now()
);

alter table public.site_admins enable row level security;
alter table public.site_content enable row level security;
alter table public.work_photos enable row level security;
alter table public.customer_leads enable row level security;

create policy "Admins can read their own admin record"
  on public.site_admins for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Anyone can read website content"
  on public.site_content for select
  to anon, authenticated
  using (true);

create policy "Admins can manage website content"
  on public.site_content for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

create policy "Anyone can read project photos"
  on public.work_photos for select
  to anon, authenticated
  using (true);

create policy "Admins can manage project photos"
  on public.work_photos for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

create policy "Admins can read customer requests"
  on public.customer_leads for select
  to authenticated
  using (public.is_site_admin());

grant select on public.site_admins to authenticated;
grant select on public.site_content, public.work_photos to anon, authenticated;
grant insert, update, delete on public.site_content, public.work_photos to authenticated;
grant select on public.customer_leads to authenticated;
grant all on public.customer_leads to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'work-photos',
  'work-photos',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Anyone can view project photo files"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'work-photos');

create policy "Admins can upload project photo files"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'work-photos' and public.is_site_admin());

create policy "Admins can update project photo files"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'work-photos' and public.is_site_admin())
  with check (bucket_id = 'work-photos' and public.is_site_admin());

create policy "Admins can delete project photo files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'work-photos' and public.is_site_admin());
