-- Crystal People — schema
-- Run this once in the Supabase SQL editor, then run seed.sql.
-- Safe to re-run: everything is guarded with "if not exists" / "or replace".

create extension if not exists "pgcrypto";

/* ── people ───────────────────────────────────────────────────────────────── */

create table if not exists public.employees (
  id          text primary key,
  name        text not null check (length(trim(name)) > 0),
  email       text not null unique check (position('@' in email) > 1),
  title       text not null,
  department  text not null,
  joined_at   date not null,
  manager_id  text references public.employees (id) on delete set null,
  created_at  timestamptz not null default now()
);

/* ── one review per person per month ──────────────────────────────────────── */

create table if not exists public.reviews (
  id              uuid primary key default gen_random_uuid(),
  employee_id     text not null references public.employees (id) on delete cascade,
  period          text not null check (period ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  output_quality  smallint not null check (output_quality between 1 and 5),
  attendance      smallint not null check (attendance between 1 and 5),
  teamwork        smallint not null check (teamwork between 1 and 5),
  comment         text not null check (length(trim(comment)) between 1 and 2000),
  created_by      text not null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint reviews_one_per_cycle unique (employee_id, period)
);

create index if not exists reviews_period_idx on public.reviews (period desc);
create index if not exists reviews_employee_idx on public.reviews (employee_id, period desc);

/* ── keep updated_at honest when a review is re-filed ─────────────────────── */

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists reviews_touch_updated_at on public.reviews;
create trigger reviews_touch_updated_at
  before update on public.reviews
  for each row execute function public.touch_updated_at();

/* ── access ──────────────────────────────────────────────────────────────────
   The app talks to Postgres from the server with the service role key, so no
   anonymous policy is granted here. RLS is on anyway: if the anon key ever
   leaks into a client bundle it still cannot read or write reviews.
   Employees therefore never query the table directly; the server decides what
   a session is allowed to see.
   ─────────────────────────────────────────────────────────────────────────── */

alter table public.employees enable row level security;
alter table public.reviews  enable row level security;

revoke all on public.employees from anon, authenticated;
revoke all on public.reviews  from anon, authenticated;

/* ── convenience view for reporting ───────────────────────────────────────── */

create or replace view public.review_averages
with (security_invoker = true) as
select
  r.id,
  r.employee_id,
  e.name,
  e.department,
  r.period,
  r.output_quality,
  r.attendance,
  r.teamwork,
  round((r.output_quality + r.attendance + r.teamwork)::numeric / 3, 1) as average,
  r.comment,
  r.created_at
from public.reviews r
join public.employees e on e.id = r.employee_id;
