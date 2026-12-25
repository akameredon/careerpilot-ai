create or replace function public.careerpilot_my_identity()
returns jsonb language sql security definer set search_path = ''
as $$
  select (select to_jsonb(p) from private.career_master_profiles p where p.owner_id = auth.uid() limit 1);
$$;
create or replace function public.careerpilot_my_evidence()
returns jsonb language sql security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(to_jsonb(e) order by e.created_at), '[]'::jsonb)
  from private.career_profile_evidence e
  join private.career_master_profiles p on p.id = e.profile_id
  where p.owner_id = auth.uid();
$$;
create or replace function public.careerpilot_create_identity(p_full_name text,p_preferred_positioning text,p_professional_summary text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare result jsonb;
begin
  if auth.uid() is null then raise exception 'authentication required'; end if;
  if length(trim(coalesce(p_full_name,''))) < 1 or length(p_full_name) > 180 then raise exception 'invalid name'; end if;
  insert into private.career_master_profiles(owner_id,full_name,preferred_positioning,professional_summary,profile_data,open_questions,profile_status)
  values(auth.uid(),trim(p_full_name),left(coalesce(p_preferred_positioning,''),240),left(coalesce(p_professional_summary,''),3000),'{}'::jsonb,'[]'::jsonb,'draft')
  returning to_jsonb(private.career_master_profiles.*) into result;
  return result;
end;
$$;
create or replace function public.careerpilot_update_identity(p_id uuid,p_full_name text,p_preferred_positioning text,p_professional_summary text,p_search_market text,p_opportunity_priority text,p_timezone text,p_daily_search_time time,p_profile_data jsonb)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'authentication required'; end if;
  if p_search_market not in ('global','africa','nigeria') then raise exception 'invalid search market'; end if;
  if p_opportunity_priority not in ('balanced','income','career','entrepreneurship') then raise exception 'invalid priority'; end if;
  perform 1 from private.career_master_profiles where id=p_id and owner_id=auth.uid();
  if not found then raise exception 'profile not found'; end if;
  update private.career_master_profiles set full_name=left(trim(p_full_name),180),preferred_positioning=left(coalesce(p_preferred_positioning,''),240),
    professional_summary=left(coalesce(p_professional_summary,''),3000),search_market=p_search_market,opportunity_priority=p_opportunity_priority,
    timezone=p_timezone,daily_search_time=p_daily_search_time,profile_data=coalesce(p_profile_data,'{}'::jsonb),updated_at=now()
  where id=p_id and owner_id=auth.uid();
  return true;
end;
$$;
create or replace function public.careerpilot_add_evidence(p_profile_id uuid,p_category text,p_claim text,p_evidence_needed text,p_notes text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare result jsonb;
begin
  if auth.uid() is null then raise exception 'authentication required'; end if;
  if not exists(select 1 from private.career_master_profiles where id=p_profile_id and owner_id=auth.uid()) then raise exception 'profile not found'; end if;
  insert into private.career_profile_evidence(profile_id,category,claim,verification_status,evidence_needed,notes)
  values(p_profile_id,left(trim(p_category),80),left(trim(p_claim),1200),'needs_clarification',nullif(left(coalesce(p_evidence_needed,''),500),''),nullif(left(coalesce(p_notes,''),1000),''))
  returning to_jsonb(private.career_profile_evidence.*) into result;
  return result;
end;
$$;
create or replace function public.careerpilot_update_evidence(p_id uuid,p_status text,p_evidence_needed text,p_notes text)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'authentication required'; end if;
  if p_status not in ('user_reported','publicly_listed','document_verified','third_party_confirmed','needs_clarification','conflicting','excluded') then raise exception 'invalid evidence status'; end if;
  update private.career_profile_evidence e set verification_status=p_status,evidence_needed=nullif(left(coalesce(p_evidence_needed,''),500),''),notes=nullif(left(coalesce(p_notes,''),1000),'')
  from private.career_master_profiles p where e.id=p_id and p.id=e.profile_id and p.owner_id=auth.uid();
  if not found then raise exception 'evidence not found'; end if;
  return true;
end;
$$;
revoke all on function public.careerpilot_my_identity() from public, anon;
revoke all on function public.careerpilot_my_evidence() from public, anon;
revoke all on function public.careerpilot_create_identity(text,text,text) from public, anon;
revoke all on function public.careerpilot_update_identity(uuid,text,text,text,text,text,text,time,jsonb) from public, anon;
revoke all on function public.careerpilot_add_evidence(uuid,text,text,text,text) from public, anon;
revoke all on function public.careerpilot_update_evidence(uuid,text,text,text) from public, anon;
grant execute on function public.careerpilot_my_identity() to authenticated;
grant execute on function public.careerpilot_my_evidence() to authenticated;
grant execute on function public.careerpilot_create_identity(text,text,text) to authenticated;
grant execute on function public.careerpilot_update_identity(uuid,text,text,text,text,text,text,time,jsonb) to authenticated;
grant execute on function public.careerpilot_add_evidence(uuid,text,text,text,text) to authenticated;
grant execute on function public.careerpilot_update_evidence(uuid,text,text,text) to authenticated;