do $$ begin create type public.blotter_type as enum ('formal_complaint','record_only');
exception when duplicate_object then null; end $$;
do $$ begin create type public.blotter_status as enum ('open','under_mediation','settled','endorsed','dismissed','closed');
exception when duplicate_object then null; end $$;
do $$ begin create type public.blotter_party_role as enum ('complainant','respondent','witness');
exception when duplicate_object then null; end $$;

create sequence if not exists public.blotter_entry_seq;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create table if not exists public.blotter_entries (
  id uuid primary key default gen_random_uuid(),
  entry_no text not null unique default (
    to_char(now() at time zone 'Asia/Manila', 'YYYY') || '-' ||
    lpad(nextval('public.blotter_entry_seq')::text, 4, '0')
  ),
  entry_type public.blotter_type not null,
  status public.blotter_status not null default 'open',
  category text,
  incident_at timestamptz not null,
  incident_location text not null,
  narrative text not null,
  recorded_by uuid references public.profiles(id),
  recorded_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);
create index if not exists blotter_entries_created_idx on public.blotter_entries (created_at desc);
create index if not exists blotter_entries_incident_idx on public.blotter_entries (incident_at desc);
create index if not exists blotter_entries_type_status_idx on public.blotter_entries (entry_type, status);
create index if not exists blotter_entries_entry_no_idx on public.blotter_entries (entry_no);
drop trigger if exists blotter_entries_touch on public.blotter_entries;
create trigger blotter_entries_touch before update on public.blotter_entries
  for each row execute function public.touch_updated_at();

create table if not exists public.blotter_parties (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.blotter_entries(id) on delete cascade,
  role public.blotter_party_role not null,
  resident_id uuid references public.residents(id) on delete set null,
  full_name text not null check (length(trim(full_name)) > 0),
  address text,
  contact_number text check (contact_number is null or contact_number ~ '^09[0-9]{9}$'),
  created_at timestamptz not null default now()
);
create index if not exists blotter_parties_entry_idx on public.blotter_parties (entry_id);
create index if not exists blotter_parties_resident_idx on public.blotter_parties (resident_id);
create index if not exists blotter_parties_name_idx on public.blotter_parties (full_name);

create table if not exists public.blotter_updates (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.blotter_entries(id) on delete cascade,
  note text not null check (length(trim(note)) > 0),
  new_status public.blotter_status,
  created_by uuid references public.profiles(id),
  created_by_name text,
  created_at timestamptz not null default now()
);
create index if not exists blotter_updates_entry_idx on public.blotter_updates (entry_id);

alter table public.blotter_entries enable row level security;
alter table public.blotter_parties enable row level security;
alter table public.blotter_updates enable row level security;

drop policy if exists blotter_entries_select on public.blotter_entries;
create policy blotter_entries_select on public.blotter_entries for select to authenticated
  using (public.get_my_role() in ('admin','secretary','captain'));
drop policy if exists blotter_entries_insert on public.blotter_entries;
create policy blotter_entries_insert on public.blotter_entries for insert to authenticated
  with check (public.get_my_role() in ('admin','secretary'));
drop policy if exists blotter_entries_update on public.blotter_entries;
create policy blotter_entries_update on public.blotter_entries for update to authenticated
  using (public.get_my_role() in ('admin','secretary'))
  with check (public.get_my_role() in ('admin','secretary'));
drop policy if exists blotter_entries_delete on public.blotter_entries;
create policy blotter_entries_delete on public.blotter_entries for delete to authenticated
  using (public.get_my_role() = 'admin');

drop policy if exists blotter_parties_select on public.blotter_parties;
create policy blotter_parties_select on public.blotter_parties for select to authenticated
  using (public.get_my_role() in ('admin','secretary','captain'));
drop policy if exists blotter_parties_insert on public.blotter_parties;
create policy blotter_parties_insert on public.blotter_parties for insert to authenticated
  with check (public.get_my_role() in ('admin','secretary'));
drop policy if exists blotter_parties_update on public.blotter_parties;
create policy blotter_parties_update on public.blotter_parties for update to authenticated
  using (public.get_my_role() in ('admin','secretary'))
  with check (public.get_my_role() in ('admin','secretary'));
drop policy if exists blotter_parties_delete on public.blotter_parties;
create policy blotter_parties_delete on public.blotter_parties for delete to authenticated
  using (public.get_my_role() in ('admin','secretary'));

drop policy if exists blotter_updates_select on public.blotter_updates;
create policy blotter_updates_select on public.blotter_updates for select to authenticated
  using (public.get_my_role() in ('admin','secretary','captain'));
drop policy if exists blotter_updates_insert on public.blotter_updates;
create policy blotter_updates_insert on public.blotter_updates for insert to authenticated
  with check (public.get_my_role() in ('admin','secretary'));

create or replace function public.validate_blotter_entry()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.entry_type = 'record_only' and new.status is distinct from 'closed'::public.blotter_status then
    raise exception 'Record-only entries must remain closed';
  end if;
  if new.entry_type = 'formal_complaint' and new.status = 'closed'::public.blotter_status then
    raise exception 'Formal complaints cannot use the closed status';
  end if;
  if new.incident_location is null or length(trim(new.incident_location)) = 0 then
    raise exception 'Incident location is required';
  end if;
  if new.narrative is null or length(trim(new.narrative)) = 0 then
    raise exception 'Narrative is required';
  end if;
  return new;
end $$;

drop trigger if exists validate_blotter_entry_insert on public.blotter_entries;
create trigger validate_blotter_entry_insert
  before insert or update on public.blotter_entries
  for each row execute function public.validate_blotter_entry();

create or replace function public.guard_blotter_status_change()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status is distinct from old.status
     and coalesce(current_setting('blotter.status_change_via_update', true), 'false') <> 'true' then
    raise exception 'Change blotter status only through an update';
  end if;
  return new;
end $$;

drop trigger if exists guard_blotter_status_change on public.blotter_entries;
create trigger guard_blotter_status_change
  before update on public.blotter_entries
  for each row execute function public.guard_blotter_status_change();

create or replace function public.add_blotter_update(
  p_entry_id uuid,
  p_note text,
  p_new_status public.blotter_status default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_entry public.blotter_entries%rowtype;
  v_actor_name text;
begin
  if coalesce(public.get_my_role()::text, '') not in ('admin','secretary') then
    raise exception 'Not authorized to update blotter entries';
  end if;
  if p_note is null or length(trim(p_note)) = 0 then
    raise exception 'Update note is required';
  end if;

  select * into v_entry
  from public.blotter_entries
  where id = p_entry_id;
  if not found then
    raise exception 'Blotter entry not found';
  end if;

  if v_entry.entry_type = 'record_only' then
    if p_new_status is not null and p_new_status <> 'closed'::public.blotter_status then
      raise exception 'Record-only entries cannot use mediation statuses';
    end if;
  elsif p_new_status = 'closed'::public.blotter_status then
    raise exception 'Formal complaints cannot use the closed status';
  end if;

  select full_name into v_actor_name
  from public.profiles
  where id = auth.uid();

  insert into public.blotter_updates (
    entry_id, note, new_status, created_by, created_by_name
  ) values (
    p_entry_id, trim(p_note), p_new_status, auth.uid(), v_actor_name
  );

  if p_new_status is not null then
    perform set_config('blotter.status_change_via_update', 'true', true);
    update public.blotter_entries
    set status = p_new_status
    where id = p_entry_id;
  end if;
end;
$$;
revoke all on function public.add_blotter_update(uuid, text, public.blotter_status) from public, anon;
grant execute on function public.add_blotter_update(uuid, text, public.blotter_status) to authenticated;

drop trigger if exists audit_blotter_entries on public.blotter_entries;
create trigger audit_blotter_entries after insert or update or delete on public.blotter_entries
  for each row execute function public.log_audit();

drop trigger if exists audit_blotter_parties on public.blotter_parties;
create trigger audit_blotter_parties after insert or update or delete on public.blotter_parties
  for each row execute function public.log_audit();

drop trigger if exists audit_blotter_updates on public.blotter_updates;
create trigger audit_blotter_updates after insert or update or delete on public.blotter_updates
  for each row execute function public.log_audit();
