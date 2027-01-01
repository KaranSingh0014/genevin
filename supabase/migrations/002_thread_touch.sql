-- Allow the two people in an accepted thread to bump updated_at after a message.
-- Other fields stay fixed. An opportunity can move from open to closed, and nothing else.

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
  if old.status = 'accepted' and new.status = 'accepted' then
    return new;
  end if;
  if old.status <> 'pending' or new.status not in ('accepted', 'declined') then
    raise exception 'invalid introduction status change';
  end if;
  return new;
end;
$$;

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
  if old.status = 'accepted' and new.status = 'accepted' then
    return new;
  end if;
  if old.status <> 'pending' or new.status not in ('accepted', 'declined') then
    raise exception 'invalid proposal status change';
  end if;
  return new;
end;
$$;

create or replace function public.guard_opportunity()
returns trigger
language plpgsql
as $$
begin
  if new.owner_id <> old.owner_id
     or new.kind <> old.kind
     or new.title <> old.title
     or new.description <> old.description
     or new.requirements <> old.requirements
     or new.location <> old.location
     or new.deadline <> old.deadline
     or new.pilot_budget_inr is distinct from old.pilot_budget_inr
     or new.created_at <> old.created_at
  then
    raise exception 'opportunity fields are immutable';
  end if;
  if old.status <> 'open' or new.status <> 'closed' then
    raise exception 'an opportunity can only be closed';
  end if;
  return new;
end;
$$;

drop trigger if exists opportunities_guard on public.opportunities;
create trigger opportunities_guard
  before update on public.opportunities
  for each row execute function public.guard_opportunity();

create policy intro_party_touch on public.intro_requests
  for update to authenticated
  using (status = 'accepted' and (from_user_id = auth.uid() or to_user_id = auth.uid()))
  with check (status = 'accepted' and (from_user_id = auth.uid() or to_user_id = auth.uid()));

create policy proposal_party_touch on public.proposals
  for update to authenticated
  using (
    status = 'accepted'
    and (
      from_user_id = auth.uid()
      or exists (
        select 1 from public.opportunities
        where opportunities.id = proposals.opportunity_id
          and opportunities.owner_id = auth.uid()
      )
    )
  )
  with check (
    status = 'accepted'
    and (
      from_user_id = auth.uid()
      or exists (
        select 1 from public.opportunities
        where opportunities.id = proposals.opportunity_id
          and opportunities.owner_id = auth.uid()
      )
    )
  );
