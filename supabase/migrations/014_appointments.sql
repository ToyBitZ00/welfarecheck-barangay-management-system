-- 014_appointments.sql — public document visit booking (no BEAMS)

-- ---------------------------------------------------------------------------
-- Settings
-- ---------------------------------------------------------------------------
alter table public.barangay_settings
  add column if not exists appointments_enabled boolean not null default true,
  add column if not exists appointments_note text;

-- Recreate public info RPC with appointment fields (keep excluding punong_barangay).
drop function if exists public.get_public_barangay_info();
create function public.get_public_barangay_info()
returns table (
  barangay text,
  municipality text,
  province text,
  facebook_url text,
  public_intro text,
  appointments_enabled boolean,
  appointments_note text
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
    s.public_intro,
    s.appointments_enabled,
    s.appointments_note
  from public.barangay_settings s
  where s.id = 1;
$$;

revoke all on function public.get_public_barangay_info() from public, anon;
grant execute on function public.get_public_barangay_info() to anon, authenticated;

-- Public document list for the request form (no templates / wording).
drop function if exists public.list_public_certificate_types();
create function public.list_public_certificate_types()
returns table (
  id uuid,
  code text,
  name text,
  requires_appearance boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    ct.id,
    ct.code,
    ct.name,
    ct.requires_appearance
  from public.certificate_types ct
  where ct.is_active is true
  order by ct.name;
$$;

revoke all on function public.list_public_certificate_types() from public;
grant execute on function public.list_public_certificate_types() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Table
-- ---------------------------------------------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  requester_name text not null
    check (length(trim(requester_name)) > 0),
  contact_no text not null
    check (contact_no ~ '^09[0-9]{9}$'),
  document_type_id uuid references public.certificate_types(id),
  document_label text,
  purpose text,
  preferred_date date not null,
  preferred_time text
    check (preferred_time is null or preferred_time in ('morning', 'afternoon')),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled', 'no_show')),
  scheduled_at timestamptz,
  resident_id uuid references public.residents(id),
  staff_notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(id),
  updated_at timestamptz not null default now(),
  confirmed_at timestamptz,
  confirmed_by uuid references public.profiles(id),
  confirmed_by_name text,
  completed_at timestamptz,
  cancelled_at timestamptz,
  constraint appointments_document_required check (
    document_type_id is not null
    or length(trim(coalesce(document_label, ''))) > 0
  )
);

create index if not exists appointments_status_date_idx
  on public.appointments (status, preferred_date desc, created_at desc);
create index if not exists appointments_preferred_date_idx
  on public.appointments (preferred_date desc);
create index if not exists appointments_resident_idx
  on public.appointments (resident_id);

drop trigger if exists appointments_touch_updated_at on public.appointments;
create trigger appointments_touch_updated_at
  before update on public.appointments
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Guards
-- ---------------------------------------------------------------------------
create or replace function public.guard_appointment_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.requester_name := trim(new.requester_name);
  new.contact_no := trim(new.contact_no);
  new.document_label := nullif(trim(coalesce(new.document_label, '')), '');
  new.purpose := nullif(trim(coalesce(new.purpose, '')), '');
  new.staff_notes := nullif(trim(coalesce(new.staff_notes, '')), '');

  if new.status is distinct from 'pending' then
    raise exception 'New appointments must start as pending';
  end if;
  if new.scheduled_at is not null
     or new.confirmed_at is not null
     or new.confirmed_by is not null
     or new.confirmed_by_name is not null
     or new.completed_at is not null
     or new.cancelled_at is not null then
    raise exception 'New appointments cannot set lifecycle fields';
  end if;
  if new.document_type_id is null
     and length(trim(coalesce(new.document_label, ''))) = 0 then
    raise exception 'Document type or label is required';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_appointment_insert on public.appointments;
create trigger guard_appointment_insert
  before insert on public.appointments
  for each row execute function public.guard_appointment_insert();

-- Block direct edits to status / lifecycle columns unless RPC session flag is set.
create or replace function public.guard_appointment_status_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if coalesce(current_setting('appointments.status_change_via_rpc', true), 'false') = 'true' then
    return new;
  end if;

  if new.status is distinct from old.status
     or new.scheduled_at is distinct from old.scheduled_at
     or new.confirmed_at is distinct from old.confirmed_at
     or new.confirmed_by is distinct from old.confirmed_by
     or new.confirmed_by_name is distinct from old.confirmed_by_name
     or new.completed_at is distinct from old.completed_at
     or new.cancelled_at is distinct from old.cancelled_at then
    raise exception 'Change appointment status only through set_appointment_status';
  end if;

  if old.status in ('completed', 'cancelled', 'no_show') then
    raise exception 'Closed appointments are read-only';
  end if;

  if new.created_at is distinct from old.created_at
     or new.created_by is distinct from old.created_by then
    raise exception 'Appointment creation fields are immutable';
  end if;

  new.requester_name := trim(new.requester_name);
  new.contact_no := trim(new.contact_no);
  new.document_label := nullif(trim(coalesce(new.document_label, '')), '');
  new.purpose := nullif(trim(coalesce(new.purpose, '')), '');
  new.staff_notes := nullif(trim(coalesce(new.staff_notes, '')), '');

  return new;
end;
$$;

drop trigger if exists guard_appointment_status_change on public.appointments;
create trigger guard_appointment_status_change
  before update on public.appointments
  for each row execute function public.guard_appointment_status_change();

drop trigger if exists audit_appointments on public.appointments;
create trigger audit_appointments
  after insert or update or delete on public.appointments
  for each row execute function public.log_audit();

-- ---------------------------------------------------------------------------
-- RPCs
-- ---------------------------------------------------------------------------
drop function if exists public.request_appointment(
  text, text, uuid, text, text, date, text
);
create function public.request_appointment(
  p_requester_name text,
  p_contact_no text,
  p_document_type_id uuid default null,
  p_document_label text default null,
  p_purpose text default null,
  p_preferred_date date default null,
  p_preferred_time text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_enabled boolean;
  v_id uuid;
  v_name text;
  v_contact text;
  v_label text;
  v_purpose text;
  v_time text;
  v_type_ok boolean;
begin
  select appointments_enabled into v_enabled
  from public.barangay_settings
  where id = 1;
  if coalesce(v_enabled, false) is not true then
    raise exception 'Appointment requests are currently unavailable';
  end if;

  v_name := trim(coalesce(p_requester_name, ''));
  v_contact := trim(coalesce(p_contact_no, ''));
  v_label := nullif(trim(coalesce(p_document_label, '')), '');
  v_purpose := nullif(trim(coalesce(p_purpose, '')), '');
  v_time := nullif(trim(coalesce(p_preferred_time, '')), '');

  if length(v_name) = 0 then
    raise exception 'Name is required';
  end if;
  if v_contact !~ '^09[0-9]{9}$' then
    raise exception 'Enter a valid PH mobile number';
  end if;
  if p_preferred_date is null then
    raise exception 'Preferred date is required';
  end if;
  if v_time is not null and v_time not in ('morning', 'afternoon') then
    raise exception 'Preferred time must be morning or afternoon';
  end if;
  if p_document_type_id is null and v_label is null then
    raise exception 'Select a document or enter another document name';
  end if;

  if p_document_type_id is not null then
    select exists (
      select 1
      from public.certificate_types ct
      where ct.id = p_document_type_id
        and ct.is_active is true
    ) into v_type_ok;
    if not coalesce(v_type_ok, false) then
      raise exception 'Selected document is not available';
    end if;
  end if;

  insert into public.appointments (
    requester_name,
    contact_no,
    document_type_id,
    document_label,
    purpose,
    preferred_date,
    preferred_time,
    status,
    created_by
  ) values (
    v_name,
    v_contact,
    p_document_type_id,
    v_label,
    v_purpose,
    p_preferred_date,
    v_time,
    'pending',
    auth.uid()
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.request_appointment(text, text, uuid, text, text, date, text)
  from public;
grant execute on function public.request_appointment(text, text, uuid, text, text, date, text)
  to anon, authenticated;

drop function if exists public.set_appointment_status(
  uuid, text, timestamptz, uuid, text
);
create function public.set_appointment_status(
  p_id uuid,
  p_status text,
  p_scheduled_at timestamptz default null,
  p_resident_id uuid default null,
  p_staff_notes text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.appointments%rowtype;
  v_actor_name text;
  v_status text;
  v_notes text;
begin
  if coalesce(public.get_my_role()::text, '') not in ('admin', 'secretary', 'clerk') then
    raise exception 'Not authorized to manage appointments';
  end if;

  v_status := trim(coalesce(p_status, ''));
  if v_status not in ('confirmed', 'completed', 'cancelled', 'no_show') then
    raise exception 'Invalid appointment status';
  end if;

  select * into v_row
  from public.appointments
  where id = p_id
  for update;
  if not found then
    raise exception 'Appointment not found';
  end if;

  if v_row.status in ('completed', 'cancelled', 'no_show') then
    raise exception 'Closed appointments cannot change status';
  end if;

  if v_status = 'confirmed' then
    if v_row.status <> 'pending' then
      raise exception 'Only pending appointments can be confirmed';
    end if;
    if p_scheduled_at is null then
      raise exception 'Scheduled date and time is required to confirm';
    end if;
  elsif v_status in ('completed', 'no_show') then
    if v_row.status <> 'confirmed' then
      raise exception 'Only confirmed appointments can be completed or marked no-show';
    end if;
  elsif v_status = 'cancelled' then
    if v_row.status not in ('pending', 'confirmed') then
      raise exception 'Only pending or confirmed appointments can be cancelled';
    end if;
  end if;

  if p_resident_id is not null then
    if not exists (
      select 1 from public.residents r where r.id = p_resident_id
    ) then
      raise exception 'Resident not found';
    end if;
  end if;

  select full_name into v_actor_name from public.profiles where id = auth.uid();
  v_notes := nullif(trim(coalesce(p_staff_notes, '')), '');

  perform set_config('appointments.status_change_via_rpc', 'true', true);

  update public.appointments
  set
    status = v_status,
    scheduled_at = case
      when v_status = 'confirmed' then p_scheduled_at
      else scheduled_at
    end,
    resident_id = coalesce(p_resident_id, resident_id),
    staff_notes = case
      when p_staff_notes is null then staff_notes
      else v_notes
    end,
    confirmed_at = case
      when v_status = 'confirmed' then now()
      else confirmed_at
    end,
    confirmed_by = case
      when v_status = 'confirmed' then auth.uid()
      else confirmed_by
    end,
    confirmed_by_name = case
      when v_status = 'confirmed' then v_actor_name
      else confirmed_by_name
    end,
    completed_at = case
      when v_status = 'completed' then now()
      else completed_at
    end,
    cancelled_at = case
      when v_status in ('cancelled', 'no_show') then now()
      else cancelled_at
    end
  where id = p_id;
end;
$$;

revoke all on function public.set_appointment_status(uuid, text, timestamptz, uuid, text)
  from public, anon;
grant execute on function public.set_appointment_status(uuid, text, timestamptz, uuid, text)
  to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.appointments enable row level security;

drop policy if exists appointments_select on public.appointments;
create policy appointments_select on public.appointments
  for select to authenticated
  using (
    public.get_my_role() in ('admin', 'secretary', 'clerk', 'captain')
  );

drop policy if exists appointments_insert on public.appointments;
create policy appointments_insert on public.appointments
  for insert to authenticated
  with check (
    public.get_my_role() in ('admin', 'secretary', 'clerk')
  );

drop policy if exists appointments_update on public.appointments;
create policy appointments_update on public.appointments
  for update to authenticated
  using (
    public.get_my_role() in ('admin', 'secretary', 'clerk')
  )
  with check (
    public.get_my_role() in ('admin', 'secretary', 'clerk')
  );

drop policy if exists appointments_delete on public.appointments;
create policy appointments_delete on public.appointments
  for delete to authenticated
  using (public.get_my_role() = 'admin');

grant select, insert, update, delete on public.appointments to authenticated;
revoke all on public.appointments from anon;

-- Optional fake pending rows (no real people).
insert into public.appointments (
  requester_name,
  contact_no,
  document_label,
  purpose,
  preferred_date,
  preferred_time,
  status
)
select *
from (
  values
    (
      'Juan Dela Cruz (TEST)',
      '09171234567',
      'Certificate of Indigency',
      'Scholarship requirement',
      (current_date + 3),
      'morning',
      'pending'
    ),
    (
      'Maria Santos (TEST)',
      '09189876543',
      'Barangay Clearance',
      'Employment',
      (current_date + 5),
      'afternoon',
      'pending'
    )
) as seed(
  requester_name,
  contact_no,
  document_label,
  purpose,
  preferred_date,
  preferred_time,
  status
)
where not exists (
  select 1
  from public.appointments a
  where a.requester_name = seed.requester_name
    and a.contact_no = seed.contact_no
);
