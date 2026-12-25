alter table private.career_master_profiles
  add column if not exists daily_search_enabled boolean not null default false;

alter table public.opportunity_records
  drop constraint if exists opportunity_records_opportunity_type_check;
alter table public.opportunity_records
  add constraint opportunity_records_opportunity_type_check
  check (opportunity_type = any (array['job','grant','fellowship','funding','tender','contract','incubation','accelerator','investment','partnership','competition','other']));

create unique index if not exists opportunity_records_owner_source_external_uidx
  on public.opportunity_records(owner_id, source_name, external_id);
create unique index if not exists opportunity_sources_owner_opportunity_source_ref_uidx
  on public.opportunity_sources(owner_id, opportunity_id, source_name, source_reference);

create table if not exists public.career_discovery_runs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  profile_id uuid not null references private.career_master_profiles(id) on delete cascade,
  local_run_date date not null,
  timezone text not null,
  scheduled_for time not null,
  status text not null default 'running' check (status in ('running','completed','partial','failed')),
  inserted_count integer not null default 0,
  updated_count integer not null default 0,
  sources jsonb not null default '[]'::jsonb,
  error text,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  unique(profile_id, local_run_date)
);
alter table public.career_discovery_runs enable row level security;
drop policy if exists "Owners can read their discovery runs" on public.career_discovery_runs;
create policy "Owners can read their discovery runs"
  on public.career_discovery_runs for select to authenticated
  using ((select auth.uid()) = owner_id);
create index if not exists career_discovery_runs_owner_started_idx
  on public.career_discovery_runs(owner_id, started_at desc);

create table if not exists private.career_discovery_config (
  singleton boolean primary key default true check (singleton),
  cron_secret_sha256 text not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
alter table private.career_discovery_config enable row level security;

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;