-- ============================================================
-- BantaZone — Supabase Schema
-- Run this in your Supabase project → SQL Editor
-- ============================================================

-- Users table (extends auth.users)
create table public.users (
  id               uuid references auth.users on delete cascade primary key,
  username         text unique,
  supported_team   text,
  banter_score     integer not null default 0,
  onboarding_complete boolean not null default false,
  avatar_url       text,
  created_at       timestamptz not null default now()
);

-- Row Level Security
alter table public.users enable row level security;

create policy "Public profiles viewable by everyone"
  on public.users for select using (true);

create policy "Users can insert own profile"
  on public.users for insert with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.users for update using (auth.uid() = id);

-- Auto-create profile row on signup (handles email, Google, phone)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, username, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'username',
      new.raw_user_meta_data->>'full_name',
      split_part(new.email, '@', 1)
    ),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- Supabase Dashboard settings to configure:
-- Auth > Settings:
--   • "Confirm email" → OFF for faster dev (turn on before launch)
--   • Site URL → your app URL or leave blank for now
--   • Redirect URLs → add "bantazone://"
-- Auth > Providers:
--   • Enable Google (needs Google Cloud OAuth credentials)
--   • Enable Phone (needs Twilio credentials)
-- ============================================================
