do $$ begin
  create type public.resident_status as enum ('active','transferred_out','deceased');
exception when duplicate_object then null; end $$;

alter table public.residents
  add column if not exists purok text,
  add column if not exists is_pwd boolean not null default false,
  add column if not exists pwd_details text,
  add column if not exists is_solo_parent boolean not null default false,
  add column if not exists solo_parent_child_studying boolean,
  add column if not exists solo_parent_checked_on date,
  add column if not exists is_4ps boolean not null default false,
  add column if not exists status public.resident_status not null default 'active',
  add column if not exists archived_at timestamptz;

create index if not exists residents_active_idx on public.residents (status) where archived_at is null;
create index if not exists residents_name_birthdate_idx
  on public.residents (first_name, last_name, birthdate, middle_name);

-- hard delete becomes admin only (everyone else archives)
drop policy if exists residents_delete on public.residents;
create policy residents_delete on public.residents for delete to authenticated
  using (public.get_my_role() = 'admin');