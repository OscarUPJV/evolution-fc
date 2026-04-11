create extension if not exists pgcrypto;

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  custom_overall integer not null check (custom_overall >= 0 and custom_overall <= 99),
  calculated_average numeric(5,2) not null,
  stats jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists players_created_at_idx on public.players (created_at desc);
