do $$
begin
  create type public.user_role as enum ('admin','secretary','clerk','captain','resident');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);
do $$
declare
  existing_roles text[];
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'role'
      and udt_schema = 'public'
      and udt_name = 'user_role'
  ) then
    select array_agg(e.enumlabel order by e.enumsortorder)
    into existing_roles
    from pg_type t
    join pg_enum e on e.enumtypid = t.oid
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'user_role';

    if existing_roles is distinct from
       array['admin','secretary','clerk','captain','resident']::text[] then
      drop function if exists public.get_my_role() cascade;
      alter table public.profiles alter column role drop default;
      alter type public.user_role rename to user_role_legacy;
      create type public.user_role as enum ('admin','secretary','clerk','captain','resident');
      alter table public.profiles
        alter column role type public.user_role
        using (
          case lower(role::text)
            when 'admin' then 'admin'
            when 'secretary' then 'secretary'
            when 'clerk' then 'clerk'
            when 'captain' then 'captain'
            else 'resident'
          end
        )::public.user_role;
      drop type public.user_role_legacy;
    end if;
  end if;
end $$;
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'role'
  ) then
    alter table public.profiles
      add column role public.user_role not null default 'resident';
  elsif (
    select udt_name
    from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'role'
  ) <> 'user_role' then
    alter table public.profiles add column role_migrated public.user_role;
    update public.profiles
    set role_migrated = case lower(coalesce(role::text, 'resident'))
      when 'admin' then 'admin'::public.user_role
      when 'secretary' then 'secretary'::public.user_role
      when 'clerk' then 'clerk'::public.user_role
      when 'captain' then 'captain'::public.user_role
      else 'resident'::public.user_role
    end;
    alter table public.profiles drop column role;
    alter table public.profiles rename column role_migrated to role;
    alter table public.profiles alter column role set default 'resident';
    alter table public.profiles alter column role set not null;
  end if;
end $$;
alter table public.profiles alter column role set default 'resident';
update public.profiles
set role = 'resident'
where role::text not in ('admin','secretary','clerk','captain','resident');
alter table public.profiles enable row level security;

-- 2. Helper (security definer avoids RLS recursion; "current_role" is reserved in Postgres)
create or replace function public.get_my_role()
returns public.user_role language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid()
$$;

-- 3. Auto-create profile on signup (lowest role)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data->>'full_name', ''),
      new.email,
      'New user'
    )
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Backfill existing users as admin (only dev accounts exist so far)
insert into public.profiles (id, full_name)
select
  id,
  coalesce(
    nullif(raw_user_meta_data->>'full_name', ''),
    email,
    'New user'
  )
from auth.users
on conflict (id) do nothing;
update public.profiles set role = 'admin' where role = 'resident';

-- 5. Role-change guard: admin any; secretary only among clerk/captain/resident
create or replace function public.guard_role_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null then
    if public.get_my_role() = 'admin' then return new; end if;
    if public.get_my_role() = 'secretary'
       and old.role in ('clerk','captain')
       and new.role in ('clerk','captain') then return new; end if;
    raise exception 'Not allowed to change role';
  end if;
  return new;
end $$;

create trigger profiles_guard_role before update on public.profiles
  for each row execute function public.guard_role_change();

-- 6. Drop all old permissive policies
do $body$
declare r record;
begin
  for r in select tablename, policyname from pg_policies
           where schemaname = 'public'
             and tablename in ('profiles','households','residents','certificates','barangay_settings')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $body$;

-- 7. Profiles
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.get_my_role() in ('admin','secretary'));
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.get_my_role() = 'admin');
create policy profiles_update_secretary on public.profiles for update to authenticated
  using (public.get_my_role() = 'secretary' and role in ('clerk','captain'))
  with check (role in ('clerk','captain'));

-- 8. Residents + households: staff read; admin/secretary/clerk write; admin/secretary delete
do $body$
declare t text;
begin
  foreach t in array array['residents','households'] loop
    execute format($f$create policy %I on public.%I for select to authenticated
      using (public.get_my_role() in ('admin','secretary','clerk','captain'))$f$, t||'_select', t);
    execute format($f$create policy %I on public.%I for insert to authenticated
      with check (public.get_my_role() in ('admin','secretary','clerk'))$f$, t||'_insert', t);
    execute format($f$create policy %I on public.%I for update to authenticated
      using (public.get_my_role() in ('admin','secretary','clerk'))$f$, t||'_update', t);
    execute format($f$create policy %I on public.%I for delete to authenticated
      using (public.get_my_role() in ('admin','secretary'))$f$, t||'_delete', t);
  end loop;
end $body$;

-- 9. Certificates: captain can also update (approvals)
create policy certificates_select on public.certificates for select to authenticated
  using (public.get_my_role() in ('admin','secretary','clerk','captain'));
create policy certificates_insert on public.certificates for insert to authenticated
  with check (public.get_my_role() in ('admin','secretary','clerk'));
create policy certificates_update on public.certificates for update to authenticated
  using (public.get_my_role() in ('admin','secretary','clerk','captain'));
create policy certificates_delete on public.certificates for delete to authenticated
  using (public.get_my_role() in ('admin','secretary'));

-- 10. Certificate header settings: staff read; admin/secretary edit
create policy settings_select on public.barangay_settings for select to authenticated
  using (public.get_my_role() in ('admin','secretary','clerk','captain'));
create policy settings_insert on public.barangay_settings for insert to authenticated
  with check (public.get_my_role() in ('admin','secretary'));
create policy settings_update on public.barangay_settings for update to authenticated
  using (public.get_my_role() in ('admin','secretary'));

-- 11. Audit log (written only by trigger, readable by admin/secretary)
create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  action text not null,
  table_name text not null,
  record_id text,
  old_data jsonb,
  new_data jsonb
);
alter table public.audit_log enable row level security;
create policy audit_select on public.audit_log for select to authenticated
  using (public.get_my_role() in ('admin','secretary'));

create or replace function public.log_audit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (actor, action, table_name, record_id, old_data, new_data)
  values (
    auth.uid(), tg_op, tg_table_name,
    coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id'),
    case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end
  );
  return null;
end $$;

do $body$
declare t text;
begin
  foreach t in array array['profiles','households','residents','certificates','barangay_settings'] loop
    execute format('create trigger %I after insert or update or delete on public.%I
      for each row execute function public.log_audit()', 'audit_'||t, t);
  end loop;
end $body$;