-- Run once per Supabase project after the scheduler migration.
-- The generated secret is stored only in Supabase Vault; never commit its value.
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'careerpilot_cron_secret');

-- Run this as a separate statement after the Vault secret has been created.
insert into private.career_discovery_config(singleton, cron_secret_sha256, enabled)
select true, encode(extensions.digest(decrypted_secret, 'sha256'), 'hex'), true
from vault.decrypted_secrets
where name = 'careerpilot_cron_secret'
on conflict (singleton) do update
set cron_secret_sha256 = excluded.cron_secret_sha256, enabled = true;

-- The worker checks each enabled profile's own IANA timezone and saved local time.
-- Five-minute polling allows timezone-aware schedules without hard-coding one UTC hour.
select cron.schedule(
  'careerpilot-daily-discovery-check',
  '*/5 * * * *',
  $$
    select net.http_post(
      url := 'https://bdnkahalbsqvfjllfzoh.supabase.co/functions/v1/careerpilot-daily-discovery',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'careerpilot_cron_secret')
      ),
      body := jsonb_build_object('trigger', 'scheduled-check'),
      timeout_milliseconds := 55000
    );
  $$
);

-- Opt a specific profile in only after the owner has explicitly enabled daily discovery.
-- Example:
-- update private.career_master_profiles
-- set daily_search_enabled = true
-- where owner_id = auth.uid();