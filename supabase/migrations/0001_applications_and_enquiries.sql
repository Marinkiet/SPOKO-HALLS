-- SPOKO-HALLS: artist applications and buyer enquiries.
-- Anyone may submit (insert only). Only users whose app_metadata.role is 'admin' may read or moderate.
-- app_metadata can only be set server-side, unlike user_metadata, so it is safe for authorisation.

create or replace function public.is_admin() returns boolean
language sql stable as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create table if not exists public.artist_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200 and email like '%_@_%._%'),
  portfolio_url text not null check (char_length(portfolio_url) between 8 and 300 and portfolio_url ~* '^https?://'),
  medium text not null check (char_length(medium) between 2 and 120),
  statement text not null check (char_length(statement) between 20 and 2000),
  consent boolean not null check (consent = true),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  reviewer_note text check (char_length(reviewer_note) <= 2000)
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  artwork_id text not null check (char_length(artwork_id) between 2 and 80),
  buyer_name text not null check (char_length(buyer_name) between 2 and 120),
  buyer_email text not null check (char_length(buyer_email) between 5 and 200 and buyer_email like '%_@_%._%'),
  message text not null check (char_length(message) between 10 and 2000),
  consent boolean not null check (consent = true),
  status text not null default 'new' check (status in ('new', 'replied', 'closed'))
);

alter table public.artist_applications enable row level security;
alter table public.enquiries enable row level security;

-- Public visitors can submit, but not read, change or delete.
create policy "anyone can apply" on public.artist_applications
  for insert to anon, authenticated
  with check (status = 'pending' and reviewer_note is null);

create policy "anyone can enquire" on public.enquiries
  for insert to anon, authenticated
  with check (status = 'new');

-- Administrators moderate.
create policy "admins read applications" on public.artist_applications
  for select to authenticated using (public.is_admin());
create policy "admins update applications" on public.artist_applications
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "admins read enquiries" on public.enquiries
  for select to authenticated using (public.is_admin());
create policy "admins update enquiries" on public.enquiries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
