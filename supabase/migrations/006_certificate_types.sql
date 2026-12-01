create table if not exists public.certificate_types (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  fee numeric(10,2) not null default 0,
  requires_appearance boolean not null default false,
  is_active boolean not null default true
);
alter table public.certificate_types enable row level security;

drop policy if exists certificate_types_select on public.certificate_types;
create policy certificate_types_select on public.certificate_types for select to authenticated
  using (public.get_my_role() in ('admin','secretary','clerk','captain'));
drop policy if exists certificate_types_insert on public.certificate_types;
create policy certificate_types_insert on public.certificate_types for insert to authenticated
  with check (public.get_my_role() in ('admin','secretary'));
drop policy if exists certificate_types_update on public.certificate_types;
create policy certificate_types_update on public.certificate_types for update to authenticated
  using (public.get_my_role() in ('admin','secretary'));

insert into public.certificate_types (code, name, is_active)
values
  ('clearance', 'Barangay Clearance', false),
  ('indigency', 'Certificate of Indigency', true),
  ('residency', 'Certificate of Residency', false),
  ('business_clearance', 'Business Clearance', false)
on conflict (code) do nothing;

alter table public.certificates
  add column if not exists type_id uuid references public.certificate_types(id),
  add column if not exists purpose text,
  add column if not exists fee_amount numeric(10,2) not null default 0,
  add column if not exists issued_by uuid references public.profiles(id),
  add column if not exists issued_by_name text,
  add column if not exists issued_at timestamptz,
  add column if not exists print_count integer not null default 0,
  add column if not exists snapshot jsonb;

alter type public.cert_status add value if not exists 'issued';

update public.certificates c
set type_id = ct.id
from public.certificate_types ct
where c.type_id is null
  and c.type::text = ct.code;

alter table public.certificates alter column type_id set not null;

update public.certificates c
set snapshot = jsonb_build_object(
  'full_name', concat_ws(' ', r.first_name, r.middle_name, r.last_name),
  'age', extract(year from age(coalesce(c.issued_at, c.created_at)::date, r.birthdate))::integer,
  'civil_status', r.civil_status,
  'purok', r.purok,
  'address', h.address
)
from public.residents r
left join public.households h on h.id = r.household_id
where c.snapshot is null
  and c.issued_at is not null
  and c.resident_id = r.id;

update public.certificates c
set issued_by_name = p.full_name
from public.profiles p
where c.issued_by_name is null
  and c.issued_by = p.id;

drop function if exists public.increment_certificate_print_count(uuid);
create function public.increment_certificate_print_count(p_certificate_id uuid)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  updated_count integer;
begin
  update public.certificates c
  set print_count = coalesce(c.print_count, 0) + 1
  where c.id = p_certificate_id
    and c.snapshot is not null
    and c.status::text in ('issued', 'released')
  returning c.print_count into updated_count;

  if updated_count is null then
    raise exception 'Certificate is not available for printing';
  end if;

  return updated_count;
end;
$$;
revoke all on function public.increment_certificate_print_count(uuid) from public;
grant execute on function public.increment_certificate_print_count(uuid) to authenticated;

drop trigger if exists audit_certificate_types on public.certificate_types;
create trigger audit_certificate_types after insert or update or delete on public.certificate_types
  for each row execute function public.log_audit();