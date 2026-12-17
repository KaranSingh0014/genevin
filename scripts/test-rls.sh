#!/usr/bin/env bash
# Permission checks against local PostgreSQL. Uses two signed-in roles and one outsider.
# This is not a Supabase project. It stubs auth.uid() the way the policies expect.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DB="genevin_rls_test"

sudo -u postgres psql -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS ${DB};"
sudo -u postgres psql -v ON_ERROR_STOP=1 -c "CREATE DATABASE ${DB};"

sudo -u postgres psql -v ON_ERROR_STOP=1 -d "$DB" <<'SQL'
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
end
$$;

create schema auth;
create table auth.users (
  id uuid primary key,
  email text,
  raw_user_meta_data jsonb not null default '{}'::jsonb
);

create or replace function auth.uid()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;

grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
SQL

sudo -u postgres psql -v ON_ERROR_STOP=1 -d "$DB" -f "$ROOT/supabase/migrations/001_init.sql"
sudo -u postgres psql -v ON_ERROR_STOP=1 -d "$DB" -f "$ROOT/supabase/migrations/002_thread_touch.sql"

sudo -u postgres psql -v ON_ERROR_STOP=1 -d "$DB" <<'SQL'
insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-4111-8111-111111111111', 'founder@example.com', '{"full_name":"Founder One"}'),
  ('22222222-2222-4222-8222-222222222222', 'reader@example.com', '{"full_name":"Reader Two"}'),
  ('33333333-3333-4333-8333-333333333333', 'outsider@example.com', '{"full_name":"Outsider Three"}');

-- Founder saves a draft.
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
insert into public.startups (id, owner_id, name, pitch, problem, solution, sector, stage, city, needs, status)
values (
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
  '11111111-1111-4111-8111-111111111111',
  'Draft Probe',
  'A short pitch.',
  'A problem.',
  'A solution.',
  'Agriculture',
  'Pilot',
  'Vadodara',
  array['Pilot farm'],
  'draft'
);

-- Reader cannot see the draft.
select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', false);
do $$
begin
  if exists (select 1 from public.startups where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1') then
    raise exception 'draft was visible to another account';
  end if;
end
$$;

-- Founder publishes. Reader can see it. Public profile has no email column.
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
update public.startups set status = 'published' where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';

select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', false);
do $$
begin
  if not exists (select 1 from public.startups where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1' and status = 'published') then
    raise exception 'published startup was hidden';
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'email'
  ) then
    raise exception 'profiles table exposes email';
  end if;
  if exists (select 1 from public.private_contacts where user_id = '11111111-1111-4111-8111-111111111111') then
    raise exception 'reader could read the founder email';
  end if;
end
$$;

-- Founder cannot introduce themselves.
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
do $$
begin
  begin
    insert into public.intro_requests (startup_id, from_user_id, to_user_id, purpose, note, status)
    values (
      'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
      '11111111-1111-4111-8111-111111111111',
      '11111111-1111-4111-8111-111111111111',
      'Pilot conversation',
      'Myself.',
      'pending'
    );
    raise exception 'self introduction was allowed';
  exception
    when check_violation then null;
    when insufficient_privilege then null;
  end;
end
$$;

-- Reader requests an introduction. A second open request is refused.
select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', false);
insert into public.intro_requests (id, startup_id, from_user_id, to_user_id, purpose, note, status)
values (
  'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
  '22222222-2222-4222-8222-222222222222',
  '11111111-1111-4111-8111-111111111111',
  'Pilot conversation',
  'I want to visit the farm.',
  'pending'
);
do $$
begin
  begin
    insert into public.intro_requests (startup_id, from_user_id, to_user_id, purpose, note, status)
    values (
      'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
      '22222222-2222-4222-8222-222222222222',
      '11111111-1111-4111-8111-111111111111',
      'Pilot conversation',
      'Again.',
      'pending'
    );
    raise exception 'duplicate introduction was allowed';
  exception
    when unique_violation then null;
  end;
end
$$;

-- No message before accept.
do $$
begin
  begin
    insert into public.messages (thread_kind, thread_id, from_user_id, body)
    values ('intro', 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1', '22222222-2222-4222-8222-222222222222', 'Hello before accept');
    raise exception 'message before accept was allowed';
  exception
    when insufficient_privilege then null;
  end;
end
$$;

-- Founder accepts. Both can message. Outsider cannot read the thread.
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
update public.intro_requests set status = 'accepted' where id = 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1';
insert into public.messages (thread_kind, thread_id, from_user_id, body)
values ('intro', 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1', '11111111-1111-4111-8111-111111111111', 'Accepted. Write here.');
update public.intro_requests set updated_at = now() where id = 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1' and status = 'accepted';

select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', false);
insert into public.messages (thread_kind, thread_id, from_user_id, body)
values ('intro', 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1', '22222222-2222-4222-8222-222222222222', 'Thank you.');

select set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', false);
do $$
begin
  if exists (select 1 from public.intro_requests where id = 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1') then
    raise exception 'outsider could read the introduction';
  end if;
  if exists (select 1 from public.messages where thread_id = 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1') then
    raise exception 'outsider could read the messages';
  end if;
end
$$;

-- Reader posts an opportunity. Founder proposes. Outsider cannot read the proposal.
select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', false);
insert into public.opportunities (id, owner_id, kind, title, description, requirements, location, deadline, pilot_budget_inr, status)
values (
  'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
  '22222222-2222-4222-8222-222222222222',
  'pilot',
  'Irrigation trial',
  'Need a sensor trial.',
  'A working probe.',
  'Vadodara',
  '2027-03-01',
  40000,
  'open'
);

select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
insert into public.proposals (id, opportunity_id, startup_id, from_user_id, body, status)
values (
  'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1',
  'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
  '11111111-1111-4111-8111-111111111111',
  'We can run the trial.',
  'pending'
);

select set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', false);
do $$
begin
  if exists (select 1 from public.proposals where id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1') then
    raise exception 'outsider could read the proposal';
  end if;
end
$$;

-- Closing the opportunity blocks a new proposal. Details cannot be rewritten.
select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', false);
update public.opportunities set status = 'closed' where id = 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1';
do $$
begin
  begin
    update public.opportunities set title = 'Changed' where id = 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1';
    raise exception 'closed opportunity title was changed';
  exception
    when raise_exception then
      if sqlerrm = 'closed opportunity title was changed' then raise; end if;
  end;
end
$$;

select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
insert into public.startups (id, owner_id, name, pitch, problem, solution, sector, stage, city, needs, status)
values (
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb8',
  '11111111-1111-4111-8111-111111111111',
  'Second Probe',
  'Another pitch.',
  'A problem.',
  'A solution.',
  'Agriculture',
  'Pilot',
  'Vadodara',
  array['Pilot farm'],
  'published'
);
do $$
begin
  begin
    insert into public.proposals (opportunity_id, startup_id, from_user_id, body, status)
    values (
      'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
      'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb8',
      '11111111-1111-4111-8111-111111111111',
      'Too late.',
      'pending'
    );
    raise exception 'proposal after close was allowed';
  exception
    when insufficient_privilege then null;
  end;
end
$$;

reset role;
select 'rls checks passed' as result;
SQL
