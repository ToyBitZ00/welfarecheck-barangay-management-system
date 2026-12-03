create table if not exists public.blotter_categories (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0
);
insert into public.blotter_categories (code, name, sort_order) values
  ('vaw', 'Violence Against Women (VAW)', 1),
  ('child_protection', 'Child Protection', 2),
  ('property', 'Property Dispute', 3),
  ('physical_injury', 'Physical Injury', 4),
  ('disturbance', 'Public Disturbance / Noise', 5),
  ('other', 'Other', 99)
on conflict (code) do nothing;

update public.blotter_entries set category = 'other'
where category is null or category not in (select code from public.blotter_categories);
alter table public.blotter_entries drop constraint if exists blotter_entries_category_fkey;
alter table public.blotter_entries add constraint blotter_entries_category_fkey
  foreign key (category) references public.blotter_categories(code) on update cascade;

create table if not exists public.report_types (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0
);
insert into public.report_types (code, name, description, sort_order) values
  ('blotter_summary', 'Blotter Summary', 'Blotter entries recorded in the period, by type, status and category', 1),
  ('certificates_summary', 'Certificates Issued Summary', 'Certificates issued in the period by type and purpose, with fees', 2),
  ('population_summary', 'Population and Sector Summary', 'Residents by sex, civil status, age group, sector and purok as of the date generated', 3)
on conflict (code) do nothing;

create table if not exists public.report_submissions (
  id uuid primary key default gen_random_uuid(),
  report_type_id uuid not null references public.report_types(id),
  period_kind text not null check (period_kind in ('monthly','quarterly','semiannual','yearly')),
  period_start date not null,
  period_end date not null,
  status text not null default 'draft' check (status in ('draft','submitted')),
  snapshot jsonb,
  generated_at timestamptz,
  generated_by uuid references public.profiles(id),
  generated_by_name text,
  submitted_at timestamptz,
  submitted_by uuid references public.profiles(id),
  submitted_by_name text,
  notes text,
  created_at timestamptz not null default now(),
  check (period_end >= period_start)
);
create index if not exists report_submissions_type_period_idx
  on public.report_submissions (report_type_id, period_start desc);

create or replace function public.guard_report_submission()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    if old.status = 'submitted' then raise exception 'Submitted reports cannot be deleted'; end if;
    return old;
  end if;
  if old.status = 'submitted' then raise exception 'Submitted reports are read-only'; end if;
  if new.status = 'submitted' and new.snapshot is null then
    raise exception 'Generate the report before submitting';
  end if;
  return new;
end $$;
drop trigger if exists guard_report_submission on public.report_submissions;
create trigger guard_report_submission before update or delete on public.report_submissions
  for each row execute function public.guard_report_submission();

alter table public.blotter_categories enable row level security;
alter table public.report_types enable row level security;
alter table public.report_submissions enable row level security;

create policy blotter_categories_select on public.blotter_categories for select to authenticated
  using (public.get_my_role() in ('admin','secretary','captain'));
create policy blotter_categories_insert on public.blotter_categories for insert to authenticated
  with check (public.get_my_role() in ('admin','secretary'));
create policy blotter_categories_update on public.blotter_categories for update to authenticated
  using (public.get_my_role() in ('admin','secretary'))
  with check (public.get_my_role() in ('admin','secretary'));

create policy report_types_select on public.report_types for select to authenticated
  using (public.get_my_role() in ('admin','secretary','captain'));
create policy report_types_insert on public.report_types for insert to authenticated
  with check (public.get_my_role() = 'admin');
create policy report_types_update on public.report_types for update to authenticated
  using (public.get_my_role() in ('admin','secretary'))
  with check (public.get_my_role() in ('admin','secretary'));

create policy report_submissions_select on public.report_submissions for select to authenticated
  using (public.get_my_role() in ('admin','secretary','captain'));
create policy report_submissions_insert on public.report_submissions for insert to authenticated
  with check (public.get_my_role() in ('admin','secretary'));
create policy report_submissions_update on public.report_submissions for update to authenticated
  using (public.get_my_role() in ('admin','secretary'))
  with check (public.get_my_role() in ('admin','secretary'));
create policy report_submissions_delete on public.report_submissions for delete to authenticated
  using (public.get_my_role() in ('admin','secretary'));

create trigger audit_blotter_categories after insert or update or delete on public.blotter_categories
  for each row execute function public.log_audit();
create trigger audit_report_types after insert or update or delete on public.report_types
  for each row execute function public.log_audit();
create trigger audit_report_submissions after insert or update or delete on public.report_submissions
  for each row execute function public.log_audit();

-- Aggregate generators (security invoker). Manila day bounds:
-- (p_start)::timestamp at time zone 'Asia/Manila' <= ts
--   < (p_end + 1)::timestamp at time zone 'Asia/Manila'
-- Never include names, narratives, or contact details.

create or replace function public.report_blotter_summary(p_start date, p_end date)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_role public.user_role := public.get_my_role();
  v_from timestamptz := (p_start)::timestamp at time zone 'Asia/Manila';
  v_to timestamptz := (p_end + 1)::timestamp at time zone 'Asia/Manila';
begin
  if v_role is null or v_role not in (
    'admin'::public.user_role,
    'secretary'::public.user_role,
    'captain'::public.user_role
  ) then
    raise exception 'Not authorized';
  end if;
  if p_start is null or p_end is null or p_end < p_start then
    raise exception 'Invalid period';
  end if;

  return jsonb_build_object(
    'total', (
      select count(*)::integer
      from public.blotter_entries e
      where e.archived_at is null
        and e.created_at >= v_from
        and e.created_at < v_to
    ),
    'by_type', jsonb_build_object(
      'formal_complaint', (
        select count(*)::integer
        from public.blotter_entries e
        where e.archived_at is null
          and e.created_at >= v_from
          and e.created_at < v_to
          and e.entry_type = 'formal_complaint'::public.blotter_type
      ),
      'record_only', (
        select count(*)::integer
        from public.blotter_entries e
        where e.archived_at is null
          and e.created_at >= v_from
          and e.created_at < v_to
          and e.entry_type = 'record_only'::public.blotter_type
      )
    ),
    'formal_by_status', jsonb_build_object(
      'open', (
        select count(*)::integer
        from public.blotter_entries e
        where e.archived_at is null
          and e.created_at >= v_from
          and e.created_at < v_to
          and e.entry_type = 'formal_complaint'::public.blotter_type
          and e.status = 'open'::public.blotter_status
      ),
      'under_mediation', (
        select count(*)::integer
        from public.blotter_entries e
        where e.archived_at is null
          and e.created_at >= v_from
          and e.created_at < v_to
          and e.entry_type = 'formal_complaint'::public.blotter_type
          and e.status = 'under_mediation'::public.blotter_status
      ),
      'settled', (
        select count(*)::integer
        from public.blotter_entries e
        where e.archived_at is null
          and e.created_at >= v_from
          and e.created_at < v_to
          and e.entry_type = 'formal_complaint'::public.blotter_type
          and e.status = 'settled'::public.blotter_status
      ),
      'endorsed', (
        select count(*)::integer
        from public.blotter_entries e
        where e.archived_at is null
          and e.created_at >= v_from
          and e.created_at < v_to
          and e.entry_type = 'formal_complaint'::public.blotter_type
          and e.status = 'endorsed'::public.blotter_status
      ),
      'dismissed', (
        select count(*)::integer
        from public.blotter_entries e
        where e.archived_at is null
          and e.created_at >= v_from
          and e.created_at < v_to
          and e.entry_type = 'formal_complaint'::public.blotter_type
          and e.status = 'dismissed'::public.blotter_status
      )
    ),
    'by_category', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'code', c.code,
          'name', c.name,
          'count', c.cnt
        )
        order by c.name
      )
      from (
        select
          cat.code,
          cat.name,
          count(e.id)::integer as cnt
        from public.blotter_categories cat
        left join public.blotter_entries e
          on e.category = cat.code
          and e.archived_at is null
          and e.created_at >= v_from
          and e.created_at < v_to
        group by cat.code, cat.name
        having count(e.id) > 0
      ) c
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.report_blotter_summary(date, date) from public, anon;
grant execute on function public.report_blotter_summary(date, date) to authenticated;

create or replace function public.report_certificates_summary(p_start date, p_end date)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_role public.user_role := public.get_my_role();
  v_from timestamptz := (p_start)::timestamp at time zone 'Asia/Manila';
  v_to timestamptz := (p_end + 1)::timestamp at time zone 'Asia/Manila';
begin
  if v_role is null or v_role not in (
    'admin'::public.user_role,
    'secretary'::public.user_role,
    'captain'::public.user_role
  ) then
    raise exception 'Not authorized';
  end if;
  if p_start is null or p_end is null or p_end < p_start then
    raise exception 'Invalid period';
  end if;

  return jsonb_build_object(
    'total', (
      select count(*)::integer
      from public.certificates c
      where c.issued_at is not null
        and c.issued_at >= v_from
        and c.issued_at < v_to
        and c.status in (
          'issued'::public.cert_status,
          'released'::public.cert_status
        )
    ),
    'fees_total', coalesce((
      select sum(coalesce(c.fee_amount, 0))::numeric
      from public.certificates c
      where c.issued_at is not null
        and c.issued_at >= v_from
        and c.issued_at < v_to
        and c.status in (
          'issued'::public.cert_status,
          'released'::public.cert_status
        )
    ), 0),
    'by_type', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'code', t.code,
          'name', t.name,
          'count', t.cnt,
          'fees', t.fees
        )
        order by t.name
      )
      from (
        select
          coalesce(ct.code, 'unknown') as code,
          coalesce(ct.name, 'Unknown') as name,
          count(c.id)::integer as cnt,
          coalesce(sum(coalesce(c.fee_amount, 0)), 0)::numeric as fees
        from public.certificates c
        left join public.certificate_types ct on ct.id = c.type_id
        where c.issued_at is not null
          and c.issued_at >= v_from
          and c.issued_at < v_to
          and c.status in (
            'issued'::public.cert_status,
            'released'::public.cert_status
          )
        group by coalesce(ct.code, 'unknown'), coalesce(ct.name, 'Unknown')
      ) t
    ), '[]'::jsonb),
    'by_purpose', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'purpose', p.purpose,
          'count', p.cnt
        )
        order by p.purpose
      )
      from (
        select
          coalesce(nullif(trim(c.purpose), ''), 'Unspecified') as purpose,
          count(*)::integer as cnt
        from public.certificates c
        where c.issued_at is not null
          and c.issued_at >= v_from
          and c.issued_at < v_to
          and c.status in (
            'issued'::public.cert_status,
            'released'::public.cert_status
          )
        group by coalesce(nullif(trim(c.purpose), ''), 'Unspecified')
      ) p
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.report_certificates_summary(date, date) from public, anon;
grant execute on function public.report_certificates_summary(date, date) to authenticated;

create or replace function public.report_population_summary()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_role public.user_role := public.get_my_role();
  v_today date := (now() at time zone 'Asia/Manila')::date;
begin
  if v_role is null or v_role not in (
    'admin'::public.user_role,
    'secretary'::public.user_role,
    'captain'::public.user_role
  ) then
    raise exception 'Not authorized';
  end if;

  return jsonb_build_object(
    'as_of', v_today,
    'total', (
      select count(*)::integer
      from public.residents r
      where r.archived_at is null
        and r.status = 'active'::public.resident_status
    ),
    'by_sex', jsonb_build_object(
      'male', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.sex = 'male'
      ),
      'female', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.sex = 'female'
      ),
      'unspecified', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and (r.sex is null or r.sex not in ('male', 'female'))
      )
    ),
    'by_civil_status', coalesce((
      select jsonb_object_agg(s.key, s.cnt)
      from (
        select
          coalesce(nullif(trim(r.civil_status), ''), 'unspecified') as key,
          count(*)::integer as cnt
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
        group by coalesce(nullif(trim(r.civil_status), ''), 'unspecified')
      ) s
    ), '{}'::jsonb),
    'by_age_group', jsonb_build_object(
      '0-14', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.birthdate is not null
          and r.birthdate > (v_today - interval '15 years')
      ),
      '15-17', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.birthdate is not null
          and r.birthdate <= (v_today - interval '15 years')
          and r.birthdate > (v_today - interval '18 years')
      ),
      '18-59', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.birthdate is not null
          and r.birthdate <= (v_today - interval '18 years')
          and r.birthdate > (v_today - interval '60 years')
      ),
      '60+', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.birthdate is not null
          and r.birthdate <= (v_today - interval '60 years')
      )
    ),
    'sectors', jsonb_build_object(
      'voters', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.is_voter is true
      ),
      'pwd', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.is_pwd is true
      ),
      'solo_parent', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.is_solo_parent is true
      ),
      'senior', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.birthdate is not null
          and r.birthdate <= (v_today - interval '60 years')
      ),
      'four_ps', (
        select count(*)::integer
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
          and r.is_4ps is true
      )
    ),
    'households', (
      select count(*)::integer from public.households
    ),
    'by_purok', coalesce((
      select jsonb_agg(
        jsonb_build_object('purok', p.purok, 'count', p.cnt)
        order by p.purok
      )
      from (
        select
          coalesce(nullif(trim(r.purok), ''), 'Unspecified') as purok,
          count(*)::integer as cnt
        from public.residents r
        where r.archived_at is null
          and r.status = 'active'::public.resident_status
        group by coalesce(nullif(trim(r.purok), ''), 'Unspecified')
      ) p
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.report_population_summary() from public, anon;
grant execute on function public.report_population_summary() to authenticated;