-- ==========================================================================
-- WAYFARER — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this in your Supabase Dashboard -> SQL Editor -> New Query
-- ==========================================================================

-- 1. User Profiles (Traveller & Driver)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null default 'traveller' check (role in ('traveller', 'driver')),
  vehicle_model text,
  is_available boolean default true,
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- 2. Saved Itineraries
create table if not exists public.itineraries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination text not null,
  days int not null,
  budget numeric not null,
  travellers int not null,
  interests jsonb not null default '[]'::jsonb,
  schedule jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

alter table public.itineraries enable row level security;

create policy "Users manage own itineraries"
  on public.itineraries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Saved Destinations & Local Experiences
create table if not exists public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('destination', 'experience')),
  item_id text not null,
  created_at timestamptz default now(),
  unique (user_id, item_type, item_id)
);

alter table public.saved_items enable row level security;

create policy "Users manage own saved items"
  on public.saved_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Budget Settings
create table if not exists public.budget_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total_budget numeric not null default 25000,
  updated_at timestamptz default now()
);

alter table public.budget_settings enable row level security;

create policy "Users manage own budget settings"
  on public.budget_settings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Budget Expenses
create table if not exists public.budget_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null,
  amount numeric not null,
  created_at timestamptz default now()
);

alter table public.budget_expenses enable row level security;

create policy "Users manage own expenses"
  on public.budget_expenses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Trusted Emergency Contacts
create table if not exists public.trusted_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  relation text,
  phone text not null,
  created_at timestamptz default now()
);

alter table public.trusted_contacts enable row level security;

create policy "Users manage own trusted contacts"
  on public.trusted_contacts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. Pooled Taxi Ride Requests / Bookings
create table if not exists public.ride_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ride_id text not null,
  route text not null,
  driver_name text not null,
  departure_time text not null,
  seats int not null default 1,
  total_fare numeric not null,
  status text not null default 'Requested',
  created_at timestamptz default now()
);

alter table public.ride_bookings enable row level security;

create policy "Users manage own ride bookings"
  on public.ride_bookings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
