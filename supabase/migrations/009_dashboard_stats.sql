-- Dashboard home stats (migration 009).
-- Certificate "awaiting approval" = cert_status 'pending' (approved is next; issued/released are done).
-- Open blotter cases = formal_complaint in ('open','under_mediation'); null for roles without blotter access.
-- Senior = birthdate <= Manila today minus 60 calendar years (matches isSenior()).
-- Do not apply until reviewed.

create or replace function public.get_dashboard_stats()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_role public.user_role := public.get_my_role();
  v_today date := (now() at time zone 'Asia/Manila')::date;
  v_month_start timestamptz :=
    date_trunc('month', now() at time zone 'Asia/Manila') at time zone 'Asia/Manila';
begin
  if v_role is null or v_role = 'resident'::public.user_role then
    raise exception 'Not authorized';
  end if;

  return jsonb_build_object(
    'residents_total', (
      select count(*)::integer
      from public.residents
      where archived_at is null
        and status = 'active'::public.resident_status
    ),
    'voters', (
      select count(*)::integer
      from public.residents
      where archived_at is null
        and status = 'active'::public.resident_status
        and is_voter is true
    ),
    'pwd', (
      select count(*)::integer
      from public.residents
      where archived_at is null
        and status = 'active'::public.resident_status
        and is_pwd is true
    ),
    'solo_parent', (
      select count(*)::integer
      from public.residents
      where archived_at is null
        and status = 'active'::public.resident_status
        and is_solo_parent is true
    ),
    'four_ps', (
      select count(*)::integer
      from public.residents
      where archived_at is null
        and status = 'active'::public.resident_status
        and is_4ps is true
    ),
    'senior', (
      select count(*)::integer
      from public.residents
      where archived_at is null
        and status = 'active'::public.resident_status
        and birthdate <= (v_today - interval '60 years')
    ),
    'households', (
      select count(*)::integer from public.households
    ),
    'certificates_pending', (
      select count(*)::integer
      from public.certificates
      where status = 'pending'::public.cert_status
    ),
    'certificates_issued_month', (
      select count(*)::integer
      from public.certificates
      where issued_at is not null
        and issued_at >= v_month_start
        and status in (
          'issued'::public.cert_status,
          'released'::public.cert_status
        )
    ),
    'blotter_open', case
      when v_role in (
        'admin'::public.user_role,
        'secretary'::public.user_role,
        'captain'::public.user_role
      ) then (
        select count(*)::integer
        from public.blotter_entries
        where archived_at is null
          and entry_type = 'formal_complaint'::public.blotter_type
          and status in (
            'open'::public.blotter_status,
            'under_mediation'::public.blotter_status
          )
      )
      else null
    end
  );
end;
$$;

revoke all on function public.get_dashboard_stats() from public, anon;
grant execute on function public.get_dashboard_stats() to authenticated;
