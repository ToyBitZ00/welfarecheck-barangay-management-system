-- 012_programs.sql — barangay programs and ayuda/payout tracking (no BEAMS)
-- Clerk rule (v1): select all program tables + program_members insert/update/delete only.
-- Clerk has no create/edit/delete on programs, program_types, program_distributions, or program_payouts.

create table if not exists public.program_types (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  allows_payouts boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

insert into public.program_types (code, name, allows_payouts, sort_order) values
  ('medical_mission', 'Medical Mission', false, 1),
  ('gad', 'GAD Program', false, 2),
  ('senior_group', 'Senior Citizen Group', false, 3),
  ('pwd_group', 'PWD Group', false, 4),
  ('ayuda', 'Ayuda / Payout Distribution', true, 5),
  ('scholarship_referral', 'Scholarship (Referral Only)', false, 6),
  ('other', 'Other', false, 99)
on conflict (code) do nothing;

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  type_id uuid not null references public.program_types(id),
  title text not null,
  description text,
  status text not null default 'draft'
    check (status in ('draft', 'active', 'closed')),
  source text not null default 'barangay'
    check (source in ('barangay', 'municipal', 'provincial', 'other')),
  source_detail text,
  starts_on date,
  ends_on date,
  notes text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(id),
  created_by_name text,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id),
  updated_by_name text,
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

create index if not exists programs_status_idx
  on public.programs (status, created_at desc);
create index if not exists programs_type_idx
  on public.programs (type_id);

drop trigger if exists programs_touch_updated_at on public.programs;
create trigger programs_touch_updated_at
  before update on public.programs
  for each row execute function public.touch_updated_at();

create table if not exists public.program_members (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  resident_id uuid not null references public.residents(id),
  enrolled_at timestamptz not null default now(),
  referral_note text,
  notes text,
  created_by uuid references public.profiles(id),
  unique (program_id, resident_id)
);

create index if not exists program_members_program_idx
  on public.program_members (program_id, enrolled_at desc);
create index if not exists program_members_resident_idx
  on public.program_members (resident_id);

create table if not exists public.program_distributions (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  title text not null,
  distribution_date date not null,
  source text not null
    check (source in ('barangay', 'municipal', 'provincial', 'other')),
  source_detail text,
  amount_per_person numeric(12, 2)
    check (amount_per_person is null or amount_per_person >= 0),
  status text not null default 'draft'
    check (status in ('draft', 'finalized')),
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(id),
  created_by_name text,
  finalized_at timestamptz,
  finalized_by uuid references public.profiles(id),
  finalized_by_name text
);

create index if not exists program_distributions_program_idx
  on public.program_distributions (program_id, distribution_date desc);

create table if not exists public.program_payouts (
  id uuid primary key default gen_random_uuid(),
  distribution_id uuid not null references public.program_distributions(id) on delete cascade,
  resident_id uuid not null references public.residents(id),
  amount numeric(12, 2) not null check (amount >= 0),
  paid_at timestamptz,
  received boolean not null default false,
  notes text,
  unique (distribution_id, resident_id)
);

create index if not exists program_payouts_distribution_idx
  on public.program_payouts (distribution_id);
create index if not exists program_payouts_resident_idx
  on public.program_payouts (resident_id);

-- Member: active non-archived resident; program not closed / not archived.
create or replace function public.guard_program_member()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_program public.programs%rowtype;
  v_resident public.residents%rowtype;
begin
  select * into v_program from public.programs where id = new.program_id;
  if not found then
    raise exception 'Program not found';
  end if;
  if v_program.archived_at is not null then
    raise exception 'Cannot enroll members in an archived program';
  end if;
  if v_program.status = 'closed' then
    raise exception 'Cannot enroll members in a closed program';
  end if;

  select * into v_resident from public.residents where id = new.resident_id;
  if not found then
    raise exception 'Resident not found';
  end if;
  if v_resident.archived_at is not null then
    raise exception 'Cannot enroll an archived resident';
  end if;
  if v_resident.status is distinct from 'active'::public.resident_status then
    raise exception 'Only active residents can be enrolled';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_program_member on public.program_members;
create trigger guard_program_member
  before insert or update of program_id, resident_id on public.program_members
  for each row execute function public.guard_program_member();

-- Block member delete when program is closed (clerk/secretary still blocked at DB).
create or replace function public.guard_program_member_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_status text;
begin
  select status into v_status from public.programs where id = old.program_id;
  if v_status = 'closed' and coalesce(public.get_my_role()::text, '') <> 'admin' then
    raise exception 'Only admin can remove members from a closed program';
  end if;
  return old;
end;
$$;

drop trigger if exists guard_program_member_delete on public.program_members;
create trigger guard_program_member_delete
  before delete on public.program_members
  for each row execute function public.guard_program_member_delete();

-- Distribution: type must allow payouts; program not closed/archived.
-- Finalization fields and status=finalized only via finalize_distribution (RPC flag).
create or replace function public.guard_program_distribution()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_program public.programs%rowtype;
  v_allows boolean;
begin
  if tg_op = 'UPDATE'
     and coalesce(current_setting('programs.finalize_via_rpc', true), 'false') = 'true' then
    return new;
  end if;

  if tg_op = 'UPDATE' and old.status = 'finalized' then
    raise exception 'Finalized distributions are read-only';
  end if;

  if tg_op = 'UPDATE' and new.status = 'finalized'
     and coalesce(current_setting('programs.finalize_via_rpc', true), 'false') <> 'true' then
    raise exception 'Finalize distributions only through finalize_distribution';
  end if;

  if tg_op = 'UPDATE' then
    if new.finalized_at is distinct from old.finalized_at
       or new.finalized_by is distinct from old.finalized_by
       or new.finalized_by_name is distinct from old.finalized_by_name then
      raise exception 'Finalize distributions only through finalize_distribution';
    end if;
    if old.status = 'draft' and new.program_id is distinct from old.program_id then
      raise exception 'Distribution program cannot be changed';
    end if;
  end if;

  select * into v_program from public.programs where id = new.program_id;
  if not found then
    raise exception 'Program not found';
  end if;
  if v_program.archived_at is not null then
    raise exception 'Cannot create distributions for an archived program';
  end if;
  if tg_op = 'INSERT' and v_program.status = 'closed' then
    raise exception 'Cannot create distributions for a closed program';
  end if;

  select allows_payouts into v_allows
  from public.program_types
  where id = v_program.type_id;
  if coalesce(v_allows, false) is not true then
    raise exception 'This program type does not allow payouts';
  end if;

  if tg_op = 'INSERT' then
    if new.status is distinct from 'draft' then
      raise exception 'New distributions must start as draft';
    end if;
    if new.finalized_at is not null
       or new.finalized_by is not null
       or new.finalized_by_name is not null then
      raise exception 'New distributions cannot set finalization fields';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists guard_program_distribution on public.program_distributions;
create trigger guard_program_distribution
  before insert or update on public.program_distributions
  for each row execute function public.guard_program_distribution();

create or replace function public.guard_program_distribution_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status = 'finalized' then
    raise exception 'Finalized distributions cannot be deleted';
  end if;
  return old;
end;
$$;

drop trigger if exists guard_program_distribution_delete on public.program_distributions;
create trigger guard_program_distribution_delete
  before delete on public.program_distributions
  for each row execute function public.guard_program_distribution_delete();

-- Payout: resident must be a member of the distribution's program; distribution draft.
create or replace function public.guard_program_payout()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_dist public.program_distributions%rowtype;
  v_member_id uuid;
begin
  select * into v_dist
  from public.program_distributions
  where id = new.distribution_id;
  if not found then
    raise exception 'Distribution not found';
  end if;
  if v_dist.status = 'finalized' then
    raise exception 'Cannot change payouts on a finalized distribution';
  end if;

  select id into v_member_id
  from public.program_members
  where program_id = v_dist.program_id
    and resident_id = new.resident_id;
  if v_member_id is null then
    raise exception 'Payout resident must be enrolled in the program';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_program_payout on public.program_payouts;
create trigger guard_program_payout
  before insert or update on public.program_payouts
  for each row execute function public.guard_program_payout();

create or replace function public.guard_program_payout_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_status text;
begin
  select status into v_status
  from public.program_distributions
  where id = old.distribution_id;
  if v_status = 'finalized' then
    raise exception 'Cannot delete payouts on a finalized distribution';
  end if;
  return old;
end;
$$;

drop trigger if exists guard_program_payout_delete on public.program_payouts;
create trigger guard_program_payout_delete
  before delete on public.program_payouts
  for each row execute function public.guard_program_payout_delete();

create or replace function public.finalize_distribution(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.program_distributions%rowtype;
  v_actor_name text;
  v_payout_count integer;
begin
  if coalesce(public.get_my_role()::text, '') not in ('admin', 'secretary') then
    raise exception 'Not authorized to finalize distributions';
  end if;

  select * into v_row
  from public.program_distributions
  where id = p_id
  for update;
  if not found then
    raise exception 'Distribution not found';
  end if;
  if v_row.status <> 'draft' then
    raise exception 'Only draft distributions can be finalized';
  end if;

  select count(*) into v_payout_count
  from public.program_payouts
  where distribution_id = p_id;
  if coalesce(v_payout_count, 0) = 0 then
    raise exception 'Add at least one payout before finalizing';
  end if;

  select full_name into v_actor_name from public.profiles where id = auth.uid();

  perform set_config('programs.finalize_via_rpc', 'true', true);
  update public.program_distributions
  set
    status = 'finalized',
    finalized_at = now(),
    finalized_by = auth.uid(),
    finalized_by_name = v_actor_name
  where id = p_id;
end;
$$;

revoke all on function public.finalize_distribution(uuid) from public, anon;
grant execute on function public.finalize_distribution(uuid) to authenticated;

alter table public.program_types enable row level security;
alter table public.programs enable row level security;
alter table public.program_members enable row level security;
alter table public.program_distributions enable row level security;
alter table public.program_payouts enable row level security;

-- program_types: admin/secretary write; clerk+captain select; hard delete admin only
drop policy if exists program_types_select on public.program_types;
create policy program_types_select on public.program_types
  for select to authenticated
  using (public.get_my_role() in ('admin', 'secretary', 'clerk', 'captain'));

drop policy if exists program_types_insert on public.program_types;
create policy program_types_insert on public.program_types
  for insert to authenticated
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists program_types_update on public.program_types;
create policy program_types_update on public.program_types
  for update to authenticated
  using (public.get_my_role() in ('admin', 'secretary'))
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists program_types_delete on public.program_types;
create policy program_types_delete on public.program_types
  for delete to authenticated
  using (public.get_my_role() = 'admin');

-- programs: admin/secretary write; clerk+captain select; hard delete admin only
drop policy if exists programs_select on public.programs;
create policy programs_select on public.programs
  for select to authenticated
  using (public.get_my_role() in ('admin', 'secretary', 'clerk', 'captain'));

drop policy if exists programs_insert on public.programs;
create policy programs_insert on public.programs
  for insert to authenticated
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists programs_update on public.programs;
create policy programs_update on public.programs
  for update to authenticated
  using (public.get_my_role() in ('admin', 'secretary'))
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists programs_delete on public.programs;
create policy programs_delete on public.programs
  for delete to authenticated
  using (public.get_my_role() = 'admin');

-- program_members: admin/secretary/clerk write; captain select
drop policy if exists program_members_select on public.program_members;
create policy program_members_select on public.program_members
  for select to authenticated
  using (public.get_my_role() in ('admin', 'secretary', 'clerk', 'captain'));

drop policy if exists program_members_insert on public.program_members;
create policy program_members_insert on public.program_members
  for insert to authenticated
  with check (public.get_my_role() in ('admin', 'secretary', 'clerk'));

drop policy if exists program_members_update on public.program_members;
create policy program_members_update on public.program_members
  for update to authenticated
  using (public.get_my_role() in ('admin', 'secretary', 'clerk'))
  with check (public.get_my_role() in ('admin', 'secretary', 'clerk'));

drop policy if exists program_members_delete on public.program_members;
create policy program_members_delete on public.program_members
  for delete to authenticated
  using (public.get_my_role() in ('admin', 'secretary', 'clerk'));

-- program_distributions: admin/secretary write; clerk+captain select; hard delete admin only
drop policy if exists program_distributions_select on public.program_distributions;
create policy program_distributions_select on public.program_distributions
  for select to authenticated
  using (public.get_my_role() in ('admin', 'secretary', 'clerk', 'captain'));

drop policy if exists program_distributions_insert on public.program_distributions;
create policy program_distributions_insert on public.program_distributions
  for insert to authenticated
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists program_distributions_update on public.program_distributions;
create policy program_distributions_update on public.program_distributions
  for update to authenticated
  using (public.get_my_role() in ('admin', 'secretary'))
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists program_distributions_delete on public.program_distributions;
create policy program_distributions_delete on public.program_distributions
  for delete to authenticated
  using (public.get_my_role() = 'admin');

-- program_payouts: admin/secretary write; clerk+captain select (clerk no mutate in v1)
drop policy if exists program_payouts_select on public.program_payouts;
create policy program_payouts_select on public.program_payouts
  for select to authenticated
  using (public.get_my_role() in ('admin', 'secretary', 'clerk', 'captain'));

drop policy if exists program_payouts_insert on public.program_payouts;
create policy program_payouts_insert on public.program_payouts
  for insert to authenticated
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists program_payouts_update on public.program_payouts;
create policy program_payouts_update on public.program_payouts
  for update to authenticated
  using (public.get_my_role() in ('admin', 'secretary'))
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists program_payouts_delete on public.program_payouts;
create policy program_payouts_delete on public.program_payouts
  for delete to authenticated
  using (public.get_my_role() in ('admin', 'secretary'));

drop trigger if exists audit_program_types on public.program_types;
create trigger audit_program_types
  after insert or update or delete on public.program_types
  for each row execute function public.log_audit();

drop trigger if exists audit_programs on public.programs;
create trigger audit_programs
  after insert or update or delete on public.programs
  for each row execute function public.log_audit();

drop trigger if exists audit_program_members on public.program_members;
create trigger audit_program_members
  after insert or update or delete on public.program_members
  for each row execute function public.log_audit();

drop trigger if exists audit_program_distributions on public.program_distributions;
create trigger audit_program_distributions
  after insert or update or delete on public.program_distributions
  for each row execute function public.log_audit();

drop trigger if exists audit_program_payouts on public.program_payouts;
create trigger audit_program_payouts
  after insert or update or delete on public.program_payouts
  for each row execute function public.log_audit();
