create extension if not exists pgcrypto;

create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null check (role in ('admin', 'user')),
  created_at timestamptz not null default now()
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  custom_overall integer not null check (custom_overall >= 0 and custom_overall <= 99),
  calculated_average numeric(5,2) not null,
  stats jsonb not null,
  created_by uuid references public.app_users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.players
  add column if not exists created_by uuid references public.app_users(id) on delete set null;

create index if not exists app_users_created_at_idx on public.app_users (created_at asc);
create index if not exists players_created_at_idx on public.players (created_at desc);
create index if not exists players_created_by_idx on public.players (created_by);
