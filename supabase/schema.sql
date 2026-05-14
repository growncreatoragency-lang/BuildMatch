-- GovWin AI Schema
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────
create table public.profiles (
  id                   uuid references auth.users(id) on delete cascade primary key,
  username             text unique,
  full_name            text,
  company_name         text,
  avatar_url           text,
  bio                  text,
  location             text,
  naics_codes          text[] default '{}',
  certifications       text[] default '{}',
  subscription_status  text default 'free',
  analyses_used        integer default 0,
  proposals_used       integer default 0,
  onboarding_complete  boolean default false,
  created_at           timestamptz default now()
);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────
-- SAVED PROPOSALS
-- ─────────────────────────────────────────
create table public.saved_proposals (
  id              uuid default uuid_generate_v4() primary key,
  user_id         uuid references public.profiles(id) on delete cascade not null,
  contract_id     text not null,
  contract_title  text not null,
  content         jsonb not null,
  created_at      timestamptz default now()
);

-- ─────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────
alter table public.profiles enable row level security;
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

alter table public.saved_proposals enable row level security;
create policy "saved_proposals_select" on public.saved_proposals for select using (auth.uid() = user_id);
create policy "saved_proposals_insert" on public.saved_proposals for insert with check (auth.uid() = user_id);
create policy "saved_proposals_update" on public.saved_proposals for update using (auth.uid() = user_id);
create policy "saved_proposals_delete" on public.saved_proposals for delete using (auth.uid() = user_id);

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
create index saved_proposals_user_idx on public.saved_proposals(user_id);
create index saved_proposals_created_idx on public.saved_proposals(created_at desc);
