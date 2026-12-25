create or replace function public.careerpilot_scheduler_config()
returns table(cron_secret_sha256 text, enabled boolean)
language plpgsql security definer set search_path = ''
as $$
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then raise exception 'not authorized'; end if;
  return query select c.cron_secret_sha256, c.enabled from private.career_discovery_config c where c.singleton = true;
end;
$$;
create or replace function public.careerpilot_due_profiles()
returns setof jsonb language plpgsql security definer set search_path = ''
as $$
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then raise exception 'not authorized'; end if;
  return query select to_jsonb(p) from private.career_master_profiles p where p.daily_search_enabled = true;
end;
$$;
create or replace function public.careerpilot_profile_evidence(p_profile_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then raise exception 'not authorized'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('category',e.category,'claim',e.claim,'verification_status',e.verification_status)),'[]'::jsonb)
          from private.career_profile_evidence e where e.profile_id = p_profile_id);
end;
$$;
revoke all on function public.careerpilot_scheduler_config() from public, anon, authenticated;
revoke all on function public.careerpilot_due_profiles() from public, anon, authenticated;
revoke all on function public.careerpilot_profile_evidence(uuid) from public, anon, authenticated;
grant execute on function public.careerpilot_scheduler_config() to service_role;
grant execute on function public.careerpilot_due_profiles() to service_role;
grant execute on function public.careerpilot_profile_evidence(uuid) to service_role;