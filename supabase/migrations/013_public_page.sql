-- 013_public_page.sql — public barangay projects/activities CMS (no PII)

-- ---------------------------------------------------------------------------
-- Settings: public Facebook link + intro blurb (admin/secretary already UPDATE via 004)
-- ---------------------------------------------------------------------------
alter table public.barangay_settings
  add column if not exists facebook_url text,
  add column if not exists public_intro text;

-- Public landing needs name/intro/Facebook without exposing punong_barangay to anon.
-- Does not weaken barangay_settings RLS (staff select/update unchanged).
create or replace function public.get_public_barangay_info()
returns table (
  barangay text,
  municipality text,
  province text,
  facebook_url text,
  public_intro text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    s.barangay,
    s.municipality,
    s.province,
    s.facebook_url,
    s.public_intro
  from public.barangay_settings s
  where s.id = 1;
$$;

revoke all on function public.get_public_barangay_info() from public, anon;
grant execute on function public.get_public_barangay_info() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.public_posts (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('project', 'activity')),
  title text not null check (length(trim(title)) > 0),
  body text not null default '',
  event_on date,
  is_published boolean not null default false,
  published_at timestamptz,
  cover_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(id),
  created_by_name text,
  updated_at timestamptz not null default now()
);

create index if not exists public_posts_published_sort_idx
  on public.public_posts (is_published, sort_order desc, published_at desc nulls last);

create index if not exists public_posts_event_on_idx
  on public.public_posts (event_on desc nulls last);

drop trigger if exists public_posts_touch_updated_at on public.public_posts;
create trigger public_posts_touch_updated_at
  before update on public.public_posts
  for each row execute function public.touch_updated_at();

create or replace function public.guard_public_post_publish()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.title := trim(new.title);
  if length(new.title) = 0 then
    raise exception 'Title is required';
  end if;

  if new.is_published is true then
    if tg_op = 'INSERT' or coalesce(old.is_published, false) is false then
      if new.published_at is null then
        new.published_at := now();
      end if;
    end if;
  else
    new.published_at := null;
  end if;

  return new;
end;
$$;

drop trigger if exists public_posts_guard_publish on public.public_posts;
create trigger public_posts_guard_publish
  before insert or update on public.public_posts
  for each row execute function public.guard_public_post_publish();

create table if not exists public.public_post_images (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.public_posts(id) on delete cascade,
  storage_path text not null,
  alt_text text not null default '',
  sort_order integer not null default 0
);

create index if not exists public_post_images_post_idx
  on public.public_post_images (post_id, sort_order);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.public_posts enable row level security;
alter table public.public_post_images enable row level security;

drop policy if exists public_posts_select_published on public.public_posts;
create policy public_posts_select_published on public.public_posts
  for select to anon, authenticated
  using (is_published = true);

drop policy if exists public_posts_select_staff on public.public_posts;
create policy public_posts_select_staff on public.public_posts
  for select to authenticated
  using (public.get_my_role() in ('admin', 'secretary', 'captain'));

drop policy if exists public_posts_insert on public.public_posts;
create policy public_posts_insert on public.public_posts
  for insert to authenticated
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists public_posts_update on public.public_posts;
create policy public_posts_update on public.public_posts
  for update to authenticated
  using (public.get_my_role() in ('admin', 'secretary'))
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists public_posts_delete on public.public_posts;
create policy public_posts_delete on public.public_posts
  for delete to authenticated
  using (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists public_post_images_select_published on public.public_post_images;
create policy public_post_images_select_published on public.public_post_images
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.public_posts p
      where p.id = post_id
        and p.is_published = true
    )
  );

drop policy if exists public_post_images_select_staff on public.public_post_images;
create policy public_post_images_select_staff on public.public_post_images
  for select to authenticated
  using (
    public.get_my_role() in ('admin', 'secretary', 'captain')
    and exists (
      select 1 from public.public_posts p where p.id = post_id
    )
  );

drop policy if exists public_post_images_insert on public.public_post_images;
create policy public_post_images_insert on public.public_post_images
  for insert to authenticated
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists public_post_images_update on public.public_post_images;
create policy public_post_images_update on public.public_post_images
  for update to authenticated
  using (public.get_my_role() in ('admin', 'secretary'))
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists public_post_images_delete on public.public_post_images;
create policy public_post_images_delete on public.public_post_images
  for delete to authenticated
  using (public.get_my_role() in ('admin', 'secretary'));

grant select on public.public_posts to anon, authenticated;
grant select on public.public_post_images to anon, authenticated;
grant insert, update, delete on public.public_posts to authenticated;
grant insert, update, delete on public.public_post_images to authenticated;
revoke insert, update, delete on public.public_posts from anon;
revoke insert, update, delete on public.public_post_images from anon;

-- ---------------------------------------------------------------------------
-- Storage: public-media (public read; admin/secretary write under posts/)
-- App must also reject non image/jpeg|png|webp uploads.
-- Path convention: posts/{post_id}/{uuid}.ext
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'public-media',
  'public-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public_media_select" on storage.objects;
create policy "public_media_select" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'public-media');

drop policy if exists "public_media_insert" on storage.objects;
create policy "public_media_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'public-media'
    and coalesce(public.get_my_role()::text, '') in ('admin', 'secretary')
    and (storage.foldername(name))[1] = 'posts'
  );

drop policy if exists "public_media_update" on storage.objects;
create policy "public_media_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'public-media'
    and coalesce(public.get_my_role()::text, '') in ('admin', 'secretary')
    and (storage.foldername(name))[1] = 'posts'
  )
  with check (
    bucket_id = 'public-media'
    and coalesce(public.get_my_role()::text, '') in ('admin', 'secretary')
    and (storage.foldername(name))[1] = 'posts'
  );

drop policy if exists "public_media_delete" on storage.objects;
create policy "public_media_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'public-media'
    and coalesce(public.get_my_role()::text, '') in ('admin', 'secretary')
    and (storage.foldername(name))[1] = 'posts'
  );

-- ---------------------------------------------------------------------------
-- Audit
-- ---------------------------------------------------------------------------
drop trigger if exists audit_public_posts on public.public_posts;
create trigger audit_public_posts
  after insert or update or delete on public.public_posts
  for each row execute function public.log_audit();

drop trigger if exists audit_public_post_images on public.public_post_images;
create trigger audit_public_post_images
  after insert or update or delete on public.public_post_images
  for each row execute function public.log_audit();

-- ---------------------------------------------------------------------------
-- Fake sample posts (no images / no PII) for local demos
-- ---------------------------------------------------------------------------
insert into public.public_posts (
  kind, title, body, event_on, is_published, sort_order, created_by_name
)
select
  seed.kind,
  seed.title,
  seed.body,
  seed.event_on,
  seed.is_published,
  seed.sort_order,
  seed.created_by_name
from (
  values
    (
      'project'::text,
      'Barangay Hall Waiting Area Upgrade'::text,
      'Renovation of the covered waiting area and accessibility ramp at the barangay hall.'::text,
      (current_date - 45)::date,
      true,
      10,
      'System'::text
    ),
    (
      'activity'::text,
      'Community Clean-Up Drive'::text,
      'Volunteer clean-up along the main road and creek. Bring gloves and sacks.'::text,
      (current_date + 14)::date,
      true,
      20,
      'System'::text
    ),
    (
      'project'::text,
      'Draft: Street Lighting Phase 2'::text,
      'Planning notes for additional solar street lights (unpublished draft).'::text,
      null::date,
      false,
      5,
      'System'::text
    )
) as seed(kind, title, body, event_on, is_published, sort_order, created_by_name)
where not exists (
  select 1 from public.public_posts p where p.title = seed.title
);
