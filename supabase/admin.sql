-- Admin dashboard: who is an admin, plus read-only summary functions.
-- Run once, after schema.sql, in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- It is safe to run again.
--
-- What an admin can see: account activity only, meaning email, sign-up date, last
-- sign-in, whether the email is confirmed, when the plan was last saved, and totals.
-- Admins can NEVER see anyone's plan (budget, goals, holdings...). Nothing here reads
-- user_data.data.

-- Who is an admin. Row-level security is on and there are no policies, so the app
-- can't read or change this table at all. Only the functions below look at it.
-- Admins are added by hand in the SQL Editor (see the bottom of this file).
create table if not exists public.admins (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- Is the signed-in user an admin? The app uses this to show or hide the Admin page.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Totals and weekly sign-ups for the last 12 weeks. Admins only.
create or replace function public.admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'total',     (select count(*) from auth.users),
    'confirmed', (select count(*) from auth.users where email_confirmed_at is not null),
    'signedIn7', (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'),
    'withPlan',  (select count(*) from public.user_data),
    'saved7',    (select count(*) from public.user_data where updated_at > now() - interval '7 days'),
    'saved30',   (select count(*) from public.user_data where updated_at > now() - interval '30 days'),
    'weekly',    (
      select coalesce(jsonb_agg(jsonb_build_object('week', w.week::date, 'signups', (
               select count(*) from auth.users u where date_trunc('week', u.created_at) = w.week
             )) order by w.week), '[]'::jsonb)
      from generate_series(date_trunc('week', now()) - interval '11 weeks', date_trunc('week', now()), interval '1 week') as w(week)
    )
  ) into result;
  return result;
end;
$$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

-- The account list, newest first. Admins only. It has no plan contents and no user ids.
create or replace function public.admin_users()
returns table (
  user_email    text,
  joined_at     timestamptz,
  last_login_at timestamptz,
  confirmed     boolean,
  last_saved_at timestamptz,
  admin         boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;

  return query
    select u.email::text,
           u.created_at,
           u.last_sign_in_at,
           u.email_confirmed_at is not null,
           d.updated_at,
           a.user_id is not null
    from auth.users u
    left join public.user_data d on d.user_id = u.id
    left join public.admins a on a.user_id = u.id
    order by u.created_at desc
    limit 5000;
end;
$$;
revoke all on function public.admin_users() from public, anon;
grant execute on function public.admin_users() to authenticated;

-- ---------------------------------------------------------------------------
-- Make yourself an admin. Run this as a separate query, with YOUR account's email
-- (the one you registered with in the app):
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com'
--   on conflict do nothing;
--
-- Remove an admin:
--   delete from public.admins where user_id = (select id from auth.users where email = 'you@example.com');
--
-- Afterwards, reload the app. An "Admin" link then appears in the sidebar under your email.
