-- Apna Durg initial schema.
-- Apply in your own Supabase project's SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  area text,
  avatar_url text,
  bio text check (bio is null or char_length(bio) <= 240),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Admin membership is deliberately not writable/readable by app clients.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_apna_durg_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_apna_durg_admin() from public;
grant execute on function public.is_apna_durg_admin() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Durg User'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_apna_durg on auth.users;
create trigger on_auth_user_created_apna_durg
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table if not exists public.categories (
  id text primary key,
  name text not null,
  category_type text not null check (category_type in ('shop','service','community','market','other')),
  sort_order integer not null default 0
);
insert into public.categories (id, name, category_type, sort_order) values
  ('grocery','Grocery & Daily Needs','shop',1),
  ('electronics','Electronics','shop',2),
  ('food','Food & Restaurants','shop',3),
  ('repair','Repair & Maintenance','service',4),
  ('home-services','Home Services','service',5),
  ('education','Education & Tuition','service',6),
  ('health','Health & Wellness','service',7),
  ('community','Community','community',8)
on conflict (id) do nothing;

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  area text,
  category text not null default 'community',
  content text not null check (char_length(content) between 1 and 1000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_feed_idx on public.posts (status, created_at desc);
create index if not exists posts_author_idx on public.posts (author_id, created_at desc);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 600),
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on public.comments (post_id, created_at);

create table if not exists public.reactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  category text not null,
  area text not null,
  address text,
  description text check (description is null or char_length(description) <= 1000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists businesses_directory_idx on public.businesses (status, category, area);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment','business','profile')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 5 and 500),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references public.profiles(id) on delete set null,
  title text not null check (char_length(title) between 3 and 140),
  description text,
  area text,
  venue text,
  starts_at timestamptz,
  source_url text,
  status text not null default 'draft' check (status in ('draft','published','cancelled')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.businesses enable row level security;
alter table public.reports enable row level security;
alter table public.events enable row level security;

create policy "Profiles are readable" on public.profiles
  for select to anon, authenticated using (true);
create policy "Users create own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users update own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Categories are public" on public.categories
  for select to anon, authenticated using (true);

create policy "Read approved or own posts" on public.posts
  for select to anon, authenticated
  using (status = 'approved' or author_id = (select auth.uid()) or (select public.is_apna_durg_admin()));
create policy "Create pending own posts" on public.posts
  for insert to authenticated
  with check (author_id = (select auth.uid()) and status = 'pending');
create policy "Edit own pending posts" on public.posts
  for update to authenticated
  using ((author_id = (select auth.uid()) and status = 'pending') or (select public.is_apna_durg_admin()))
  with check ((author_id = (select auth.uid()) and status = 'pending') or (select public.is_apna_durg_admin()));
create policy "Delete own pending or admin posts" on public.posts
  for delete to authenticated
  using ((author_id = (select auth.uid()) and status = 'pending') or (select public.is_apna_durg_admin()));

create policy "Read comments on visible posts" on public.comments
  for select to anon, authenticated
  using (exists (
    select 1 from public.posts p
    where p.id = post_id and (p.status = 'approved' or p.author_id = (select auth.uid()) or (select public.is_apna_durg_admin()))
  ));
create policy "Comment on approved posts" on public.comments
  for insert to authenticated
  with check (
    author_id = (select auth.uid()) and exists (
      select 1 from public.posts p where p.id = post_id and p.status = 'approved'
    )
  );
create policy "Delete own comment or admin" on public.comments
  for delete to authenticated
  using (author_id = (select auth.uid()) or (select public.is_apna_durg_admin()));

create policy "Read reactions for approved posts" on public.reactions
  for select to anon, authenticated
  using (exists (select 1 from public.posts p where p.id = post_id and p.status = 'approved'));
create policy "Add own reaction to approved post" on public.reactions
  for insert to authenticated
  with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.posts p where p.id = post_id and p.status = 'approved'
    )
  );
create policy "Remove own reaction" on public.reactions
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Read approved or own businesses" on public.businesses
  for select to anon, authenticated
  using (status = 'approved' or owner_id = (select auth.uid()) or (select public.is_apna_durg_admin()));
create policy "Create pending own businesses" on public.businesses
  for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'pending');
create policy "Edit own pending businesses or admin" on public.businesses
  for update to authenticated
  using ((owner_id = (select auth.uid()) and status = 'pending') or (select public.is_apna_durg_admin()))
  with check ((owner_id = (select auth.uid()) and status = 'pending') or (select public.is_apna_durg_admin()));
create policy "Delete own pending businesses or admin" on public.businesses
  for delete to authenticated
  using ((owner_id = (select auth.uid()) and status = 'pending') or (select public.is_apna_durg_admin()));

create policy "Submit own reports" on public.reports
  for insert to authenticated
  with check (reporter_id = (select auth.uid()));
create policy "Admins read reports" on public.reports
  for select to authenticated using ((select public.is_apna_durg_admin()));
create policy "Admins update reports" on public.reports
  for update to authenticated
  using ((select public.is_apna_durg_admin()))
  with check ((select public.is_apna_durg_admin()));

create policy "Read published events" on public.events
  for select to anon, authenticated
  using (status = 'published' or (select public.is_apna_durg_admin()));
create policy "Admins manage events" on public.events
  for all to authenticated
  using ((select public.is_apna_durg_admin()))
  with check ((select public.is_apna_durg_admin()));

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.categories, public.posts, public.comments,
  public.reactions, public.businesses, public.events to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.posts, public.comments, public.reactions,
  public.businesses to authenticated;
grant insert on public.reports to authenticated;
grant select, update on public.reports to authenticated;
grant insert, update, delete on public.events to authenticated;

-- After you sign up, insert your own auth.users UUID here to become the first admin:
-- insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');
