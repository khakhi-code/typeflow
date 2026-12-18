-- TYPEFLOW database schema
-- Run this in Supabase → SQL Editor (or via the Supabase CLI).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Profiles (one row per auth user)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  typing_preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Private user data
-- ---------------------------------------------------------------------------
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_statistics (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.typing_sessions (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists typing_sessions_user_id_created_at_idx
  on public.typing_sessions (user_id, created_at desc);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id integer not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table if not exists public.custom_texts (
  id bigint primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);
create index if not exists custom_texts_user_id_idx on public.custom_texts (user_id);

-- ---------------------------------------------------------------------------
-- Row Level Security: users can only touch their own records.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.user_statistics enable row level security;
alter table public.typing_sessions enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.achievements enable row level security;
alter table public.custom_texts enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "settings_all_own" on public.user_settings;
create policy "settings_all_own" on public.user_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "stats_all_own" on public.user_statistics;
create policy "stats_all_own" on public.user_statistics for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "sessions_all_own" on public.typing_sessions;
create policy "sessions_all_own" on public.typing_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "lessons_all_own" on public.lesson_progress;
create policy "lessons_all_own" on public.lesson_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "achievements_all_own" on public.achievements;
create policy "achievements_all_own" on public.achievements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "texts_all_own" on public.custom_texts;
create policy "texts_all_own" on public.custom_texts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
