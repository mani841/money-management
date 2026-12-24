-- Database setup for user accounts.
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Safe to re-run.

-- One row per user holding their whole plan as JSON.
create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  -- guard against abuse: a plan is a few KB; reject anything over ~1 MB
  constraint user_data_size check (octet_length(data::text) < 1000000)
);

-- Row-level security: every query only ever sees the signed-in user's own row.
alter table public.user_data enable row level security;

drop policy if exists "Users read own data" on public.user_data;
create policy "Users read own data" on public.user_data
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own data" on public.user_data;
create policy "Users insert own data" on public.user_data
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users update own data" on public.user_data;
create policy "Users update own data" on public.user_data
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own data" on public.user_data;
create policy "Users delete own data" on public.user_data
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Signed-out visitors get no access at all; signed-in users only what the policies allow.
revoke all on public.user_data from anon;
grant select, insert, update, delete on public.user_data to authenticated;

-- Lets a signed-in user permanently delete their own account (and, via the cascade, their data).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
