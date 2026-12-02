-- 011_transfers.sql — single-barangay resident transfers (no BEAMS sync)

do $$ begin
  create type public.transfer_direction as enum ('out', 'in');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.transfer_status as enum ('pending', 'endorsed', 'accepted', 'cancelled');
exception when duplicate_object then null; end $$;

create table if not exists public.resident_transfers (
  id uuid primary key default gen_random_uuid(),
  direction public.transfer_direction not null,
  status public.transfer_status not null default 'pending',
  resident_id uuid references public.residents(id),
  first_name text not null,
  middle_name text,
  last_name text not null,
  birthdate date not null,
  sex text,
  civil_status text,
  purok text,
  from_barangay text not null,
  from_municipality text not null default '',
  from_province text not null default '',
  to_barangay text not null,
  to_municipality text not null default '',
  to_province text not null default '',
  notes text,
  endorsement_snapshot jsonb,
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(id),
  created_by_name text,
  endorsed_at timestamptz,
  endorsed_by uuid references public.profiles(id),
  endorsed_by_name text,
  accepted_at timestamptz,
  accepted_by uuid references public.profiles(id),
  accepted_by_name text,
  cancelled_at timestamptz,
  cancelled_by uuid references public.profiles(id),
  cancelled_by_name text,
  constraint resident_transfers_out_resident check (
    direction = 'in' or resident_id is not null
  )
);

create index if not exists resident_transfers_status_idx
  on public.resident_transfers (status, created_at desc);
create index if not exists resident_transfers_resident_idx
  on public.resident_transfers (resident_id);
create index if not exists resident_transfers_direction_idx
  on public.resident_transfers (direction, status);

alter table public.resident_transfers enable row level security;

drop policy if exists resident_transfers_select on public.resident_transfers;
create policy resident_transfers_select on public.resident_transfers
  for select to authenticated
  using (public.get_my_role() in ('admin', 'secretary', 'captain'));

drop policy if exists resident_transfers_insert on public.resident_transfers;
create policy resident_transfers_insert on public.resident_transfers
  for insert to authenticated
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists resident_transfers_update on public.resident_transfers;
create policy resident_transfers_update on public.resident_transfers
  for update to authenticated
  using (public.get_my_role() in ('admin', 'secretary'))
  with check (public.get_my_role() in ('admin', 'secretary'));

drop policy if exists resident_transfers_delete on public.resident_transfers;
create policy resident_transfers_delete on public.resident_transfers
  for delete to authenticated
  using (
    public.get_my_role() = 'admin'
    and status in (
      'pending'::public.transfer_status,
      'cancelled'::public.transfer_status
    )
  );

-- Inserts must start pending with empty lifecycle columns.
create or replace function public.guard_transfer_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from 'pending'::public.transfer_status then
    raise exception 'New transfers must start as pending';
  end if;
  if new.endorsement_snapshot is not null
     or new.endorsed_at is not null
     or new.endorsed_by is not null
     or new.endorsed_by_name is not null
     or new.accepted_at is not null
     or new.accepted_by is not null
     or new.accepted_by_name is not null
     or new.cancelled_at is not null
     or new.cancelled_by is not null
     or new.cancelled_by_name is not null then
    raise exception 'New transfers cannot set endorsement, acceptance, or cancellation fields';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_transfer_insert on public.resident_transfers;
create trigger guard_transfer_insert
  before insert on public.resident_transfers
  for each row execute function public.guard_transfer_insert();

-- Block direct edits to lifecycle / locked fields; RPCs set a session flag.
create or replace function public.guard_transfer_status_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if coalesce(current_setting('transfers.status_change_via_rpc', true), 'false') = 'true' then
    return new;
  end if;

  if new.direction is distinct from old.direction then
    raise exception 'Transfer direction cannot be changed';
  end if;

  if new.status is distinct from old.status
     or new.endorsement_snapshot is distinct from old.endorsement_snapshot
     or new.endorsed_at is distinct from old.endorsed_at
     or new.endorsed_by is distinct from old.endorsed_by
     or new.endorsed_by_name is distinct from old.endorsed_by_name
     or new.accepted_at is distinct from old.accepted_at
     or new.accepted_by is distinct from old.accepted_by
     or new.accepted_by_name is distinct from old.accepted_by_name
     or new.cancelled_at is distinct from old.cancelled_at
     or new.cancelled_by is distinct from old.cancelled_by
     or new.cancelled_by_name is distinct from old.cancelled_by_name then
    raise exception 'Change transfer status only through endorse_transfer, accept_transfer, or cancel_transfer';
  end if;

  if old.status in (
    'accepted'::public.transfer_status,
    'cancelled'::public.transfer_status
  ) then
    raise exception 'Accepted or cancelled transfers are read-only';
  end if;

  if old.status is distinct from 'pending'::public.transfer_status then
    if new.resident_id is distinct from old.resident_id
       or new.first_name is distinct from old.first_name
       or new.middle_name is distinct from old.middle_name
       or new.last_name is distinct from old.last_name
       or new.birthdate is distinct from old.birthdate
       or new.sex is distinct from old.sex
       or new.civil_status is distinct from old.civil_status
       or new.purok is distinct from old.purok
       or new.from_barangay is distinct from old.from_barangay
       or new.from_municipality is distinct from old.from_municipality
       or new.from_province is distinct from old.from_province
       or new.to_barangay is distinct from old.to_barangay
       or new.to_municipality is distinct from old.to_municipality
       or new.to_province is distinct from old.to_province
       or new.created_at is distinct from old.created_at
       or new.created_by is distinct from old.created_by
       or new.created_by_name is distinct from old.created_by_name then
      raise exception 'Only notes can be edited after a transfer leaves pending';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists guard_transfer_status_change on public.resident_transfers;
create trigger guard_transfer_status_change
  before update on public.resident_transfers
  for each row execute function public.guard_transfer_status_change();

-- Prefer cancel over delete; only pending/cancelled rows may be deleted.
create or replace function public.guard_transfer_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status not in (
    'pending'::public.transfer_status,
    'cancelled'::public.transfer_status
  ) then
    raise exception 'Only pending or cancelled transfers can be deleted; cancel instead';
  end if;
  return old;
end;
$$;

drop trigger if exists guard_transfer_delete on public.resident_transfers;
create trigger guard_transfer_delete
  before delete on public.resident_transfers
  for each row execute function public.guard_transfer_delete();

drop trigger if exists audit_resident_transfers on public.resident_transfers;
create trigger audit_resident_transfers
  after insert or update or delete on public.resident_transfers
  for each row execute function public.log_audit();

create or replace function public.endorse_transfer(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.resident_transfers%rowtype;
  v_resident public.residents%rowtype;
  v_actor_name text;
  v_snapshot jsonb;
begin
  if coalesce(public.get_my_role()::text, '') not in ('admin', 'secretary') then
    raise exception 'Not authorized to endorse transfers';
  end if;

  select * into v_row from public.resident_transfers where id = p_id for update;
  if not found then
    raise exception 'Transfer not found';
  end if;
  if v_row.status <> 'pending'::public.transfer_status then
    raise exception 'Only pending transfers can be endorsed';
  end if;

  select full_name into v_actor_name from public.profiles where id = auth.uid();

  if v_row.direction = 'out'::public.transfer_direction then
    if v_row.resident_id is null then
      raise exception 'Out-transfer requires a linked resident';
    end if;

    select * into v_resident
    from public.residents
    where id = v_row.resident_id
    for update;
    if not found then
      raise exception 'Linked resident not found';
    end if;
    if v_resident.archived_at is not null then
      raise exception 'Cannot endorse transfer for an archived resident';
    end if;
    if v_resident.status <> 'active'::public.resident_status then
      raise exception 'Out-transfer endorsement requires an active resident';
    end if;

    v_snapshot := jsonb_build_object(
      'first_name', v_resident.first_name,
      'middle_name', v_resident.middle_name,
      'last_name', v_resident.last_name,
      'birthdate', v_resident.birthdate,
      'purok', v_resident.purok,
      'sex', v_resident.sex,
      'civil_status', v_resident.civil_status,
      'from_barangay', v_row.from_barangay,
      'from_municipality', v_row.from_municipality,
      'from_province', v_row.from_province,
      'to_barangay', v_row.to_barangay,
      'to_municipality', v_row.to_municipality,
      'to_province', v_row.to_province,
      'endorsed_by', auth.uid(),
      'endorsed_by_name', v_actor_name,
      'endorsed_at', now()
    );

    update public.residents
    set status = 'transferred_out'::public.resident_status
    where id = v_resident.id;
  end if;

  perform set_config('transfers.status_change_via_rpc', 'true', true);
  update public.resident_transfers
  set
    status = 'endorsed'::public.transfer_status,
    endorsed_at = now(),
    endorsed_by = auth.uid(),
    endorsed_by_name = v_actor_name,
    endorsement_snapshot = case
      when v_row.direction = 'out'::public.transfer_direction then v_snapshot
      else endorsement_snapshot
    end
  where id = p_id;
end;
$$;

revoke all on function public.endorse_transfer(uuid) from public, anon;
grant execute on function public.endorse_transfer(uuid) to authenticated;

create or replace function public.accept_transfer(
  p_id uuid,
  p_save_anyway boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.resident_transfers%rowtype;
  v_linked public.residents%rowtype;
  v_actor_name text;
  v_duplicate public.residents%rowtype;
  v_new_id uuid;
  v_name text;
begin
  if coalesce(public.get_my_role()::text, '') not in ('admin', 'secretary') then
    raise exception 'Not authorized to accept transfers';
  end if;

  select * into v_row from public.resident_transfers where id = p_id for update;
  if not found then
    raise exception 'Transfer not found';
  end if;

  select full_name into v_actor_name from public.profiles where id = auth.uid();

  if v_row.direction = 'out'::public.transfer_direction then
    if v_row.status <> 'endorsed'::public.transfer_status then
      raise exception 'Out-transfers can only be accepted after endorsement';
    end if;

    perform set_config('transfers.status_change_via_rpc', 'true', true);
    update public.resident_transfers
    set
      status = 'accepted'::public.transfer_status,
      accepted_at = now(),
      accepted_by = auth.uid(),
      accepted_by_name = v_actor_name
    where id = p_id;

    return jsonb_build_object('ok', true, 'resident_id', v_row.resident_id);
  end if;

  -- direction = in
  if v_row.status not in (
    'pending'::public.transfer_status,
    'endorsed'::public.transfer_status
  ) then
    raise exception 'Only pending or endorsed transfer-in records can be accepted';
  end if;

  if length(trim(coalesce(v_row.first_name, ''))) = 0
     or length(trim(coalesce(v_row.last_name, ''))) = 0
     or v_row.birthdate is null then
    raise exception 'Transfer-in requires first name, last name, and birthdate';
  end if;

  if v_row.resident_id is null then
    select * into v_duplicate
    from public.residents r
    where r.first_name = v_row.first_name
      and r.last_name = v_row.last_name
      and r.birthdate = v_row.birthdate
      and (
        (v_row.middle_name is null and r.middle_name is null)
        or r.middle_name = v_row.middle_name
      )
    order by r.created_at
    limit 1;

    if found and not coalesce(p_save_anyway, false) then
      v_name := trim(concat_ws(
        ' ',
        v_duplicate.first_name,
        v_duplicate.middle_name,
        v_duplicate.last_name
      ));
      return jsonb_build_object(
        'duplicate',
        jsonb_build_object('id', v_duplicate.id, 'name', v_name)
      );
    end if;

    insert into public.residents (
      first_name,
      middle_name,
      last_name,
      birthdate,
      sex,
      civil_status,
      purok,
      status
    ) values (
      trim(v_row.first_name),
      nullif(trim(coalesce(v_row.middle_name, '')), ''),
      trim(v_row.last_name),
      v_row.birthdate,
      v_row.sex,
      v_row.civil_status,
      v_row.purok,
      'active'::public.resident_status
    )
    returning id into v_new_id;
  else
    select * into v_linked
    from public.residents
    where id = v_row.resident_id
    for update;
    if not found then
      raise exception 'Linked resident not found';
    end if;
    if v_linked.status = 'deceased'::public.resident_status then
      raise exception 'Cannot accept transfer-in for a deceased resident';
    end if;

    update public.residents
    set
      status = 'active'::public.resident_status,
      archived_at = null
    where id = v_linked.id;

    v_new_id := v_linked.id;
  end if;

  perform set_config('transfers.status_change_via_rpc', 'true', true);
  update public.resident_transfers
  set
    status = 'accepted'::public.transfer_status,
    resident_id = v_new_id,
    accepted_at = now(),
    accepted_by = auth.uid(),
    accepted_by_name = v_actor_name
  where id = p_id;

  return jsonb_build_object('ok', true, 'resident_id', v_new_id);
end;
$$;

revoke all on function public.accept_transfer(uuid, boolean) from public, anon;
grant execute on function public.accept_transfer(uuid, boolean) to authenticated;

create or replace function public.cancel_transfer(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.resident_transfers%rowtype;
  v_actor_name text;
  v_other_count integer;
begin
  if coalesce(public.get_my_role()::text, '') not in ('admin', 'secretary') then
    raise exception 'Not authorized to cancel transfers';
  end if;

  select * into v_row from public.resident_transfers where id = p_id for update;
  if not found then
    raise exception 'Transfer not found';
  end if;
  if v_row.status not in (
    'pending'::public.transfer_status,
    'endorsed'::public.transfer_status
  ) then
    raise exception 'Only pending or endorsed transfers can be cancelled';
  end if;

  select full_name into v_actor_name from public.profiles where id = auth.uid();

  if v_row.direction = 'out'::public.transfer_direction
     and v_row.status = 'endorsed'::public.transfer_status
     and v_row.resident_id is not null then
    select count(*) into v_other_count
    from public.resident_transfers t
    where t.resident_id = v_row.resident_id
      and t.id <> v_row.id
      and t.direction = 'out'::public.transfer_direction
      and t.status in (
        'endorsed'::public.transfer_status,
        'accepted'::public.transfer_status
      );

    if coalesce(v_other_count, 0) = 0 then
      update public.residents
      set status = 'active'::public.resident_status
      where id = v_row.resident_id
        and status = 'transferred_out'::public.resident_status;
    end if;
  end if;

  perform set_config('transfers.status_change_via_rpc', 'true', true);
  update public.resident_transfers
  set
    status = 'cancelled'::public.transfer_status,
    cancelled_at = now(),
    cancelled_by = auth.uid(),
    cancelled_by_name = v_actor_name
  where id = p_id;
end;
$$;

revoke all on function public.cancel_transfer(uuid) from public, anon;
grant execute on function public.cancel_transfer(uuid) to authenticated;
