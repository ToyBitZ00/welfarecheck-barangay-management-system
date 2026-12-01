alter table public.certificate_types
  add column if not exists title text,
  add column if not exists template_body text;

-- New certificate codes are stored through type_id; the legacy enum is optional.
alter table public.certificates alter column type drop not null;

create table if not exists public.barangay_officials (
  id uuid primary key default gen_random_uuid(),
  position_code text not null unique,
  position_title text not null,
  full_name text,
  is_active boolean not null default true,
  sort_order integer not null default 0
);
alter table public.barangay_officials enable row level security;
create policy officials_select on public.barangay_officials for select to authenticated
  using (public.get_my_role() in ('admin','secretary','clerk','captain'));
create policy officials_insert on public.barangay_officials for insert to authenticated
  with check (public.get_my_role() in ('admin','secretary'));
create policy officials_update on public.barangay_officials for update to authenticated
  using (public.get_my_role() in ('admin','secretary'));

create table if not exists public.certificate_type_signatories (
  type_id uuid not null references public.certificate_types(id) on delete cascade,
  position_code text not null references public.barangay_officials(position_code) on update cascade,
  sort_order integer not null default 0,
  primary key (type_id, position_code)
);
alter table public.certificate_type_signatories enable row level security;
create policy cts_select on public.certificate_type_signatories for select to authenticated
  using (public.get_my_role() in ('admin','secretary','clerk','captain'));
create policy cts_write on public.certificate_type_signatories for all to authenticated
  using (public.get_my_role() in ('admin','secretary'))
  with check (public.get_my_role() in ('admin','secretary'));

create or replace function public.replace_certificate_signatories(
  p_type_id uuid,
  p_position_codes text[]
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if public.get_my_role() not in ('admin','secretary') then
    raise exception 'Not authorized to edit certificate signatories';
  end if;
  if not exists (select 1 from public.certificate_types where id = p_type_id) then
    raise exception 'Certificate type not found';
  end if;
  if cardinality(coalesce(p_position_codes, array[]::text[])) <>
     (select count(distinct selected.code)
      from unnest(coalesce(p_position_codes, array[]::text[])) as selected(code)) then
    raise exception 'Duplicate signatory positions are not allowed';
  end if;
  if exists (
    select 1
    from unnest(coalesce(p_position_codes, array[]::text[])) as selected(code)
    left join public.barangay_officials o
      on o.position_code = selected.code and o.is_active
    where o.position_code is null
  ) then
    raise exception 'Select only active official positions';
  end if;

  insert into public.certificate_type_signatories (type_id, position_code, sort_order)
  select p_type_id, selected.code, selected.ordinality::integer
  from unnest(coalesce(p_position_codes, array[]::text[]))
       with ordinality as selected(code, ordinality)
  on conflict (type_id, position_code) do update
  set sort_order = excluded.sort_order;

  delete from public.certificate_type_signatories
  where type_id = p_type_id
    and not (position_code = any(coalesce(p_position_codes, array[]::text[])));
end;
$$;
revoke all on function public.replace_certificate_signatories(uuid, text[]) from public;
grant execute on function public.replace_certificate_signatories(uuid, text[]) to authenticated;

insert into public.barangay_officials (position_code, position_title, sort_order) values
  ('punong_barangay', 'Punong Barangay', 1),
  ('kagawad_education', 'Barangay Kagawad, Committee on Education', 2),
  ('kagawad_health', 'Barangay Kagawad, Committee on Health', 3),
  ('barangay_secretary', 'Barangay Secretary', 4)
on conflict (position_code) do nothing;

update public.barangay_officials o
set full_name = nullif(trim(s.punong_barangay), '')
from public.barangay_settings s
where o.position_code = 'punong_barangay'
  and (o.full_name is null or trim(o.full_name) = '')
  and nullif(trim(s.punong_barangay), '') is not null;

insert into public.certificate_types
  (code, name, title, template_body, is_active, requires_appearance)
values
  ('indigency', 'Certificate of Indigency', 'CERTIFICATE OF INDIGENCY',
   'TO WHOM IT MAY CONCERN: This is to certify that {{full_name}}, {{age}} years old, {{civil_status}}, and a resident of {{purok}}, Barangay {{barangay}}, is known to be indigent. This certification is issued upon request of the above-named person for {{purpose}} purposes. Issued this {{day_ordinal}} day of {{month}}, {{year}} at Barangay {{barangay}}.',
   true, false),
  ('first_time_job_seeker', 'First-Time Job Seeker Certificate', 'FIRST-TIME JOB SEEKER CERTIFICATE',
   'This is to certify that {{full_name}}, {{age}} years old, a resident of {{purok}}, Barangay {{barangay}}, is a first-time job seeker and is availing of the benefits provided to first-time job seekers. Issued this {{day_ordinal}} day of {{month}}, {{year}} at Barangay {{barangay}}.',
   true, false),
  ('clearance', 'Barangay Clearance', 'BARANGAY CLEARANCE',
   'This is to certify that {{full_name}}, {{age}} years old, {{civil_status}}, a resident of {{purok}}, Barangay {{barangay}}, is known to have no derogatory record in this barangay. Issued upon request for {{purpose}} purposes this {{day_ordinal}} day of {{month}}, {{year}} at Barangay {{barangay}}.',
   true, true),
  ('health_certificate', 'Health Certificate', 'HEALTH CERTIFICATE',
   'This is to certify that {{full_name}}, {{age}} years old, a resident of {{purok}}, Barangay {{barangay}}, requested this certification for {{purpose}} purposes. Issued this {{day_ordinal}} day of {{month}}, {{year}} at Barangay {{barangay}}.',
   true, false),
  ('donation', 'Donation Certificate', 'DONATION CERTIFICATE',
   'This is to certify that {{full_name}}, a resident of {{purok}}, Barangay {{barangay}}, is endorsed for {{purpose}}. Issued this {{day_ordinal}} day of {{month}}, {{year}} at Barangay {{barangay}}.',
   true, false),
  ('residency', 'Certificate of Residency', 'CERTIFICATE OF RESIDENCY', null, false, false),
  ('business_clearance', 'Business Clearance', 'BUSINESS CLEARANCE', null, false, false)
on conflict (code) do update
set name = excluded.name,
    title = excluded.title,
    template_body = excluded.template_body,
    is_active = excluded.is_active,
    requires_appearance = excluded.requires_appearance;

insert into public.certificate_type_signatories (type_id, position_code, sort_order)
select ct.id, v.pos, v.ord
from (values
  ('indigency','punong_barangay',1),
  ('clearance','punong_barangay',1),
  ('first_time_job_seeker','kagawad_education',1),
  ('first_time_job_seeker','punong_barangay',2),
  ('health_certificate','kagawad_health',1)
) as v(code, pos, ord)
join public.certificate_types ct on ct.code = v.code
on conflict do nothing;

alter table public.certificates
  add column if not exists appearance_verified_at timestamptz,
  add column if not exists appearance_verified_by uuid references public.profiles(id);

create trigger audit_barangay_officials after insert or update or delete on public.barangay_officials
  for each row execute function public.log_audit();
create trigger audit_certificate_type_signatories after insert or update or delete on public.certificate_type_signatories
  for each row execute function public.log_audit();