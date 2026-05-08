-- BuildMatch Full Schema
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/lrwhzwtidyzjsmcbrkje/sql
-- If re-running, drop existing tables first (see bottom of file)

create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────
create table public.profiles (
  id                   uuid references auth.users(id) on delete cascade primary key,
  username             text unique,
  full_name            text,
  avatar_url           text,
  bio                  text,
  role                 text check (role in ('builder', 'poster')) default 'builder',
  skills               text[] default '{}',
  hourly_rate          integer,
  portfolio_url        text,
  github_url           text,
  location             text,
  onboarding_complete  boolean default false,
  follower_count       integer default 0,
  following_count      integer default 0,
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
-- PROJECTS
-- ─────────────────────────────────────────
create table public.projects (
  id            uuid default uuid_generate_v4() primary key,
  title         text not null,
  description   text not null,
  budget_min    integer default 0,
  budget_max    integer default 0,
  skills_needed text[] default '{}',
  category      text,
  status        text check (status in ('open', 'in_progress', 'completed')) default 'open',
  poster_id     uuid references public.profiles(id) on delete cascade not null,
  deadline      date,
  pitch_count   integer default 0,
  views         integer default 0,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ─────────────────────────────────────────
-- PITCHES
-- ─────────────────────────────────────────
create table public.pitches (
  id            uuid default uuid_generate_v4() primary key,
  project_id    uuid references public.projects(id) on delete cascade not null,
  builder_id    uuid references public.profiles(id) on delete cascade not null,
  message       text not null,
  proposed_rate integer,
  status        text check (status in ('pending', 'accepted', 'rejected')) default 'pending',
  created_at    timestamptz default now(),
  unique (project_id, builder_id)
);

create or replace function public.increment_pitch_count()
returns trigger as $$
begin
  update public.projects set pitch_count = pitch_count + 1 where id = new.project_id;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_pitch_created
  after insert on public.pitches
  for each row execute procedure public.increment_pitch_count();

-- ─────────────────────────────────────────
-- SHOWCASE POSTS
-- ─────────────────────────────────────────
create table public.showcase_posts (
  id          uuid default uuid_generate_v4() primary key,
  builder_id  uuid references public.profiles(id) on delete cascade not null,
  title       text not null,
  description text not null,
  image_url   text,
  live_url    text,
  github_url  text,
  skills_used text[] default '{}',
  likes_count integer default 0,
  created_at  timestamptz default now()
);

create table public.showcase_likes (
  user_id  uuid references public.profiles(id) on delete cascade not null,
  post_id  uuid references public.showcase_posts(id) on delete cascade not null,
  created_at timestamptz default now(),
  primary key (user_id, post_id)
);

create or replace function public.handle_showcase_like()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.showcase_posts set likes_count = likes_count + 1 where id = new.post_id;
  elsif TG_OP = 'DELETE' then
    update public.showcase_posts set likes_count = likes_count - 1 where id = old.post_id;
  end if;
  return coalesce(new, old);
end;
$$ language plpgsql security definer;

create trigger on_showcase_like
  after insert or delete on public.showcase_likes
  for each row execute procedure public.handle_showcase_like();

-- ─────────────────────────────────────────
-- CONVERSATIONS & MESSAGES
-- ─────────────────────────────────────────
create table public.conversations (
  id               uuid default uuid_generate_v4() primary key,
  participant_1    uuid references public.profiles(id) on delete cascade not null,
  participant_2    uuid references public.profiles(id) on delete cascade not null,
  project_id       uuid references public.projects(id) on delete set null,
  last_message     text,
  last_message_at  timestamptz default now(),
  created_at       timestamptz default now(),
  unique (participant_1, participant_2)
);

create table public.messages (
  id               uuid default uuid_generate_v4() primary key,
  conversation_id  uuid references public.conversations(id) on delete cascade not null,
  sender_id        uuid references public.profiles(id) on delete cascade not null,
  content          text not null,
  read_at          timestamptz,
  created_at       timestamptz default now()
);

create or replace function public.update_conversation_last_message()
returns trigger as $$
begin
  update public.conversations
  set last_message = new.content, last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_message_sent
  after insert on public.messages
  for each row execute procedure public.update_conversation_last_message();

-- ─────────────────────────────────────────
-- NOTIFICATIONS
-- ─────────────────────────────────────────
create table public.notifications (
  id           uuid default uuid_generate_v4() primary key,
  user_id      uuid references public.profiles(id) on delete cascade not null,
  type         text not null,
  title        text not null,
  body         text,
  reference_id uuid,
  actor_id     uuid references public.profiles(id) on delete set null,
  read_at      timestamptz,
  created_at   timestamptz default now()
);

-- ─────────────────────────────────────────
-- FOLLOWS
-- ─────────────────────────────────────────
create table public.follows (
  follower_id  uuid references public.profiles(id) on delete cascade not null,
  following_id uuid references public.profiles(id) on delete cascade not null,
  created_at   timestamptz default now(),
  primary key (follower_id, following_id),
  check (follower_id != following_id)
);

create or replace function public.handle_follow()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.profiles set follower_count = follower_count + 1 where id = new.following_id;
    update public.profiles set following_count = following_count + 1 where id = new.follower_id;
  elsif TG_OP = 'DELETE' then
    update public.profiles set follower_count = follower_count - 1 where id = old.following_id;
    update public.profiles set following_count = following_count - 1 where id = old.follower_id;
  end if;
  return coalesce(new, old);
end;
$$ language plpgsql security definer;

create trigger on_follow_change
  after insert or delete on public.follows
  for each row execute procedure public.handle_follow();

-- ─────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────
alter table public.profiles enable row level security;
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

alter table public.projects enable row level security;
create policy "projects_select" on public.projects for select using (true);
create policy "projects_insert" on public.projects for insert with check (auth.uid() = poster_id);
create policy "projects_update" on public.projects for update using (auth.uid() = poster_id);
create policy "projects_delete" on public.projects for delete using (auth.uid() = poster_id);

alter table public.pitches enable row level security;
create policy "pitches_select_builder" on public.pitches for select using (auth.uid() = builder_id);
create policy "pitches_select_poster" on public.pitches for select using (
  exists (select 1 from public.projects where id = project_id and poster_id = auth.uid())
);
create policy "pitches_insert" on public.pitches for insert with check (auth.uid() = builder_id);
create policy "pitches_update_builder" on public.pitches for update using (auth.uid() = builder_id);
create policy "pitches_update_poster" on public.pitches for update using (
  exists (select 1 from public.projects where id = project_id and poster_id = auth.uid())
);

alter table public.showcase_posts enable row level security;
create policy "showcase_select" on public.showcase_posts for select using (true);
create policy "showcase_insert" on public.showcase_posts for insert with check (auth.uid() = builder_id);
create policy "showcase_update" on public.showcase_posts for update using (auth.uid() = builder_id);
create policy "showcase_delete" on public.showcase_posts for delete using (auth.uid() = builder_id);

alter table public.showcase_likes enable row level security;
create policy "showcase_likes_select" on public.showcase_likes for select using (true);
create policy "showcase_likes_insert" on public.showcase_likes for insert with check (auth.uid() = user_id);
create policy "showcase_likes_delete" on public.showcase_likes for delete using (auth.uid() = user_id);

alter table public.conversations enable row level security;
create policy "conversations_select" on public.conversations for select using (
  auth.uid() = participant_1 or auth.uid() = participant_2
);
create policy "conversations_insert" on public.conversations for insert with check (
  auth.uid() = participant_1 or auth.uid() = participant_2
);
create policy "conversations_update" on public.conversations for update using (
  auth.uid() = participant_1 or auth.uid() = participant_2
);

alter table public.messages enable row level security;
create policy "messages_select" on public.messages for select using (
  exists (
    select 1 from public.conversations
    where id = conversation_id
    and (participant_1 = auth.uid() or participant_2 = auth.uid())
  )
);
create policy "messages_insert" on public.messages for insert with check (auth.uid() = sender_id);

alter table public.notifications enable row level security;
create policy "notifications_select" on public.notifications for select using (auth.uid() = user_id);
create policy "notifications_insert" on public.notifications for insert with check (true);
create policy "notifications_update" on public.notifications for update using (auth.uid() = user_id);

alter table public.follows enable row level security;
create policy "follows_select" on public.follows for select using (true);
create policy "follows_insert" on public.follows for insert with check (auth.uid() = follower_id);
create policy "follows_delete" on public.follows for delete using (auth.uid() = follower_id);

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
create index projects_poster_idx on public.projects(poster_id);
create index projects_status_idx on public.projects(status);
create index projects_created_idx on public.projects(created_at desc);
create index pitches_project_idx on public.pitches(project_id);
create index pitches_builder_idx on public.pitches(builder_id);
create index showcase_builder_idx on public.showcase_posts(builder_id);
create index showcase_created_idx on public.showcase_posts(created_at desc);
create index messages_conv_idx on public.messages(conversation_id);
create index messages_created_idx on public.messages(created_at);
create index notifications_user_idx on public.notifications(user_id);
create index notifications_created_idx on public.notifications(created_at desc);
create index follows_follower_idx on public.follows(follower_id);
create index follows_following_idx on public.follows(following_id);

-- ─────────────────────────────────────────
-- REALTIME
-- ─────────────────────────────────────────
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.conversations;
