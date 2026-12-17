-- Genevin hosted schema. Not applied in this build: there is no Supabase project here.
-- Private pitch decks and storage buckets are intentionally absent.
-- Roles do not grant admin rights. There is no admin flag on profiles.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 80),
  headline text not null default '' check (char_length(headline) <= 140),
  city text not null default '' check (char_length(city) <= 80),
  bio text not null default '' check (char_length(bio) <= 1000),
  roles text[] not null default '{}' check (
    roles <@ array['founder', 'investor', 'student', 'business']::text[]
  ),
  created_at timestamptz not null default now()
);

create table public.private_contacts (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  email text not null check (email = '' or position('@' in email) > 1)
);

create table public.startups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  pitch text not null default '' check (char_length(pitch) <= 140),
  problem text not null default '' check (char_length(problem) <= 2000),
  solution text not null default '' check (char_length(solution) <= 2000),
  sector text not null default '',
  stage text not null default '',
  city text not null default '',
  needs text[] not null default '{}',
  demo_url text not null default '' check (demo_url = '' or demo_url ~ '^https?://\S+$'),
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    status <> 'published'
    or (
      char_length(btrim(pitch)) > 0
      and char_length(btrim(problem)) > 0
      and char_length(btrim(solution)) > 0
      and char_length(btrim(sector)) > 0
      and char_length(btrim(stage)) > 0
      and char_length(btrim(city)) > 0
      and cardinality(needs) >= 1
    )
  )
);

create index startups_discovery_idx on public.startups (status, sector, stage, city);
create index startups_owner_idx on public.startups (owner_id, updated_at desc);

create table public.progress_updates (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups (id) on delete cascade,
  happened_on date not null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  body text not null default '' check (char_length(body) <= 2000),
  created_at timestamptz not null default now()
);

create index progress_updates_startup_idx on public.progress_updates (startup_id, happened_on desc);

create table public.intro_requests (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups (id) on delete cascade,
  from_user_id uuid not null references public.profiles (id) on delete cascade,
  to_user_id uuid not null references public.profiles (id) on delete cascade,
  purpose text not null check (char_length(btrim(purpose)) between 1 and 80),
  note text not null check (char_length(btrim(note)) between 1 and 1000),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (from_user_id <> to_user_id)
);

create unique index intro_requests_one_active_idx
  on public.intro_requests (startup_id, from_user_id)
  where status in ('pending', 'accepted');
create index intro_requests_to_idx on public.intro_requests (to_user_id, status);
create index intro_requests_from_idx on public.intro_requests (from_user_id, status);

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('problem', 'pilot', 'collaboration', 'interest')),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null check (char_length(btrim(description)) between 1 and 2000),
  requirements text not null check (char_length(btrim(requirements)) between 1 and 2000),
  location text not null check (char_length(btrim(location)) between 1 and 80),
  deadline date not null,
  pilot_budget_inr integer check (pilot_budget_inr is null or (pilot_budget_inr >= 1 and pilot_budget_inr <= 100000000)),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index opportunities_discovery_idx on public.opportunities (status, kind, location);

create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  startup_id uuid not null references public.startups (id) on delete cascade,
  from_user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index proposals_one_per_startup_idx on public.proposals (opportunity_id, startup_id);
create index proposals_author_idx on public.proposals (from_user_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_kind text not null check (thread_kind in ('intro', 'proposal')),
  thread_id uuid not null,
  from_user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index messages_thread_idx on public.messages (thread_kind, thread_id, created_at);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(btrim(new.raw_user_meta_data->>'full_name'), ''), 'New member'));
  insert into public.private_contacts (user_id, email)
  values (new.id, coalesce(new.email, ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.guard_intro_request()
returns trigger
language plpgsql
as $$
begin
  if new.startup_id <> old.startup_id
     or new.from_user_id <> old.from_user_id
     or new.to_user_id <> old.to_user_id
     or new.purpose <> old.purpose
     or new.note <> old.note
     or new.created_at <> old.created_at
  then
    raise exception 'introduction request fields are immutable';
  end if;
  if old.status <> 'pending' or new.status not in ('accepted', 'declined') then
    raise exception 'invalid introduction status change';
  end if;
  return new;
end;
$$;

create trigger intro_requests_guard
  before update on public.intro_requests
  for each row execute function public.guard_intro_request();

create or replace function public.guard_proposal()
returns trigger
language plpgsql
as $$
begin
  if new.opportunity_id <> old.opportunity_id
     or new.startup_id <> old.startup_id
     or new.from_user_id <> old.from_user_id
     or new.body <> old.body
     or new.created_at <> old.created_at
  then
    raise exception 'proposal fields are immutable';
  end if;
  if old.status <> 'pending' or new.status not in ('accepted', 'declined') then
    raise exception 'invalid proposal status change';
  end if;
  return new;
end;
$$;

create trigger proposals_guard
  before update on public.proposals
  for each row execute function public.guard_proposal();

alter table public.profiles enable row level security;
alter table public.private_contacts enable row level security;
alter table public.startups enable row level security;
alter table public.progress_updates enable row level security;
alter table public.intro_requests enable row level security;
alter table public.opportunities enable row level security;
alter table public.proposals enable row level security;
alter table public.messages enable row level security;

alter table public.profiles force row level security;
alter table public.private_contacts force row level security;
alter table public.startups force row level security;
alter table public.progress_updates force row level security;
alter table public.intro_requests force row level security;
alter table public.opportunities force row level security;
alter table public.proposals force row level security;
alter table public.messages force row level security;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.private_contacts from anon, authenticated;
revoke all on table public.startups from anon, authenticated;
revoke all on table public.progress_updates from anon, authenticated;
revoke all on table public.intro_requests from anon, authenticated;
revoke all on table public.opportunities from anon, authenticated;
revoke all on table public.proposals from anon, authenticated;
revoke all on table public.messages from anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select, update on public.private_contacts to authenticated;
grant select on public.startups to anon, authenticated;
grant insert, update on public.startups to authenticated;
grant select on public.progress_updates to anon, authenticated;
grant insert on public.progress_updates to authenticated;
grant select, insert, update on public.intro_requests to authenticated;
grant select on public.opportunities to anon, authenticated;
grant insert, update on public.opportunities to authenticated;
grant select, insert, update on public.proposals to authenticated;
grant select, insert on public.messages to authenticated;

create policy profiles_read on public.profiles
  for select to anon, authenticated using (true);
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (id = auth.uid());
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy contacts_read_own on public.private_contacts
  for select to authenticated using (user_id = auth.uid());
create policy contacts_update_own on public.private_contacts
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy startups_read on public.startups
  for select to anon, authenticated
  using (status = 'published' or owner_id = auth.uid());
create policy startups_insert_own on public.startups
  for insert to authenticated
  with check (owner_id = auth.uid() and status in ('draft', 'published'));
create policy startups_update_own on public.startups
  for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy updates_read on public.progress_updates
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.startups
      where startups.id = progress_updates.startup_id
        and (startups.status = 'published' or startups.owner_id = auth.uid())
    )
  );
create policy updates_insert_owner on public.progress_updates
  for insert to authenticated
  with check (
    exists (
      select 1 from public.startups
      where startups.id = progress_updates.startup_id
        and startups.owner_id = auth.uid()
    )
  );

create policy intro_read_parties on public.intro_requests
  for select to authenticated
  using (from_user_id = auth.uid() or to_user_id = auth.uid());
create policy intro_insert on public.intro_requests
  for insert to authenticated
  with check (
    from_user_id = auth.uid()
    and status = 'pending'
    and exists (
      select 1 from public.startups
      where startups.id = intro_requests.startup_id
        and startups.status = 'published'
        and startups.owner_id = intro_requests.to_user_id
        and startups.owner_id <> auth.uid()
    )
  );
create policy intro_recipient_decides on public.intro_requests
  for update to authenticated
  using (to_user_id = auth.uid() and status = 'pending')
  with check (to_user_id = auth.uid() and status in ('accepted', 'declined'));

create policy opportunities_read on public.opportunities
  for select to anon, authenticated
  using (status = 'open' or owner_id = auth.uid());
create policy opportunities_insert_own on public.opportunities
  for insert to authenticated
  with check (owner_id = auth.uid() and status = 'open');
create policy opportunities_update_own on public.opportunities
  for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy proposals_read_parties on public.proposals
  for select to authenticated
  using (
    from_user_id = auth.uid()
    or exists (
      select 1 from public.opportunities
      where opportunities.id = proposals.opportunity_id
        and opportunities.owner_id = auth.uid()
    )
  );
create policy proposals_insert on public.proposals
  for insert to authenticated
  with check (
    from_user_id = auth.uid()
    and status = 'pending'
    and exists (
      select 1 from public.opportunities
      where opportunities.id = proposals.opportunity_id
        and opportunities.status = 'open'
        and opportunities.owner_id <> auth.uid()
    )
    and exists (
      select 1 from public.startups
      where startups.id = proposals.startup_id
        and startups.owner_id = auth.uid()
        and startups.status = 'published'
    )
  );
create policy proposals_owner_decides on public.proposals
  for update to authenticated
  using (
    status = 'pending'
    and exists (
      select 1 from public.opportunities
      where opportunities.id = proposals.opportunity_id
        and opportunities.owner_id = auth.uid()
    )
  )
  with check (
    status in ('accepted', 'declined')
    and exists (
      select 1 from public.opportunities
      where opportunities.id = proposals.opportunity_id
        and opportunities.owner_id = auth.uid()
    )
  );

create policy messages_read_accepted on public.messages
  for select to authenticated
  using (
    (
      thread_kind = 'intro'
      and exists (
        select 1 from public.intro_requests
        where intro_requests.id = messages.thread_id
          and intro_requests.status = 'accepted'
          and (intro_requests.from_user_id = auth.uid() or intro_requests.to_user_id = auth.uid())
      )
    )
    or (
      thread_kind = 'proposal'
      and exists (
        select 1
        from public.proposals
        join public.opportunities on opportunities.id = proposals.opportunity_id
        where proposals.id = messages.thread_id
          and proposals.status = 'accepted'
          and (proposals.from_user_id = auth.uid() or opportunities.owner_id = auth.uid())
      )
    )
  );
create policy messages_insert_accepted on public.messages
  for insert to authenticated
  with check (
    from_user_id = auth.uid()
    and (
      (
        thread_kind = 'intro'
        and exists (
          select 1 from public.intro_requests
          where intro_requests.id = messages.thread_id
            and intro_requests.status = 'accepted'
            and (intro_requests.from_user_id = auth.uid() or intro_requests.to_user_id = auth.uid())
        )
      )
      or (
        thread_kind = 'proposal'
        and exists (
          select 1
          from public.proposals
          join public.opportunities on opportunities.id = proposals.opportunity_id
          where proposals.id = messages.thread_id
            and proposals.status = 'accepted'
            and (proposals.from_user_id = auth.uid() or opportunities.owner_id = auth.uid())
        )
      )
    )
  );
