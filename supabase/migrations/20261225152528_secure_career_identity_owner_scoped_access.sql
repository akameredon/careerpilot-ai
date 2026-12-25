-- Career Identity: bind the existing private profile and evidence rows to the
-- authenticated account, then expose only owner-scoped, security-invoker views.
begin;
alter table private.career_master_profiles
  add column if not exists owner_id uuid references auth.users(id) on delete cascade;
update private.career_master_profiles
set owner_id = '9d03a5b2-d1b8-44ed-9503-828d1dd5435a'::uuid
where profile_key = 'macdonald-primary' and owner_id is null;
alter table private.career_master_profiles
  alter column owner_id set default auth.uid(),
  alter column profile_key set default ('career-' || auth.uid()::text),
  alter column full_name set default '',
  alter column preferred_positioning set default '',
  alter column professional_summary set default '';
create unique index if not exists career_master_profiles_owner_id_uidx on private.career_master_profiles(owner_id);
create index if not exists career_profile_evidence_profile_id_idx on private.career_profile_evidence(profile_id);
alter table private.career_master_profiles enable row level security;
alter table private.career_profile_evidence enable row level security;

drop policy if exists career_profiles_select_own on private.career_master_profiles;
create policy career_profiles_select_own on private.career_master_profiles for select to authenticated using ((select auth.uid()) = owner_id);
drop policy if exists career_profiles_insert_own on private.career_master_profiles;
create policy career_profiles_insert_own on private.career_master_profiles for insert to authenticated with check ((select auth.uid()) = owner_id);
drop policy if exists career_profiles_update_own on private.career_master_profiles;
create policy career_profiles_update_own on private.career_master_profiles for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

drop policy if exists career_evidence_select_own on private.career_profile_evidence;
create policy career_evidence_select_own on private.career_profile_evidence for select to authenticated using (exists (select 1 from private.career_master_profiles p where p.id = profile_id and p.owner_id = (select auth.uid())));
drop policy if exists career_evidence_insert_own on private.career_profile_evidence;
create policy career_evidence_insert_own on private.career_profile_evidence for insert to authenticated with check (exists (select 1 from private.career_master_profiles p where p.id = profile_id and p.owner_id = (select auth.uid())));
drop policy if exists career_evidence_update_own on private.career_profile_evidence;
create policy career_evidence_update_own on private.career_profile_evidence for update to authenticated using (exists (select 1 from private.career_master_profiles p where p.id = profile_id and p.owner_id = (select auth.uid()))) with check (exists (select 1 from private.career_master_profiles p where p.id = profile_id and p.owner_id = (select auth.uid())));
drop policy if exists career_evidence_delete_own on private.career_profile_evidence;
create policy career_evidence_delete_own on private.career_profile_evidence for delete to authenticated using (exists (select 1 from private.career_master_profiles p where p.id = profile_id and p.owner_id = (select auth.uid())));

grant usage on schema private to authenticated;
grant select, insert, update on private.career_master_profiles to authenticated;
grant select, insert, update, delete on private.career_profile_evidence to authenticated;
create or replace view public.career_master_profiles with (security_invoker = true) as
select id, profile_key, full_name, preferred_positioning, professional_summary, search_market, opportunity_priority, timezone, daily_search_time, profile_status, profile_data, open_questions, created_at, updated_at
from private.career_master_profiles;
create or replace view public.career_profile_evidence with (security_invoker = true) as
select id, profile_id, category, claim, verification_status, evidence_needed, notes, created_at
from private.career_profile_evidence;
grant select, insert, update on public.career_master_profiles to authenticated;
grant select, insert, update, delete on public.career_profile_evidence to authenticated;
commit;
