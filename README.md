# $10k → More — a money growth planner

**Live site: https://mani841.github.io/money-management/**

[![Deploy to GitHub Pages](https://github.com/mani841/money-management/actions/workflows/deploy.yml/badge.svg)](https://github.com/mani841/money-management/actions/workflows/deploy.yml)

An educational web app that answers: **"I have $10,000. How can I grow it?"** It walks through protecting yourself first (emergency fund, high-interest debt), choosing an investment mix, projecting growth, testing ideas against real market history, tracking a portfolio, cutting taxes legally, and staying motivated.

> **Not financial, tax, or legal advice.** Returns are assumptions, not guarantees. Past performance does not predict future results.

US-focused (USD, US accounts and 2026 federal tax figures).

## Features

| Section | Pages |
|---|---|
| **Start Here** | Emergency fund check · Debt vs invest (avalanche vs snowball) · 50/30/20 budget · Account priority & Roth vs Traditional |
| **Grow $10k** | Growth simulator (12 options, inflation, fees, after-tax, **Monte Carlo ranges**) · Risk-profile quiz → allocation |
| **Plan** | Multiple goals with progress · Goal planner · Millionaire timeline |
| **Backtest** | Real-price backtest · Lump sum vs dollar-cost averaging · Crash stress test (2008 / 2020 / 2022) |
| **Portfolio** | Tracker with live prices (tax lots) · Rebalancing with buy/sell amounts · Net worth history |
| **Tax** | 33 legal tax-saving tips filtered to your situation · 2026 federal tax calculator · Tax-loss harvesting & long-term countdown |
| **Inspire** | Money-management techniques · Real-life stories (sourced) · Fictional example journeys · Savings challenges |
| **Cash Flow** | Personal financial statement & cash-flow pattern · Freedom Day · Luxury check · Income mix · Financial IQ quiz |
| **Learn** | Glossary (definitions also appear as tooltips across the app) |

Exports: CSV downloads (simulator table, goals, holdings, net worth) and **Save this page as PDF** (browser print, sidebar hidden).

**Login is required.** Each person registers with email + password; their plan is saved to their own account (Supabase) and syncs across devices. Row-level security means a user can only ever read or change their own data. Users can download or delete all their data from **My account**.

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests (Vitest)
npm run build    # production build in dist/
```

### Market data (Backtest & Portfolio)

Live prices come from [Alpha Vantage](https://www.alphavantage.co/). Without a key the app runs in **demo mode (IBM only)**. Get a free key and either:

- paste it into **Add API key** on any market-data page (stored in your browser), or
- create `.env` from `.env.example` and set `VITE_ALPHAVANTAGE_KEY`.

Free keys allow about 25 requests a day; responses are cached (price history 24 h, quotes 6 h).

⚠️ In a browser-only app the key is visible to anyone using the page. Fine for personal use — put a small server-side proxy in front before publishing the site.

## User accounts (Supabase)

Accounts use [Supabase](https://supabase.com) (free tier) for sign-up, login, password reset and a Postgres table holding each user's plan.

One-time setup:

1. Create a Supabase project.
2. **SQL Editor** → run [`supabase/schema.sql`](supabase/schema.sql). It creates the `user_data` table, row-level security policies (users only see their own row), and a `delete_my_account()` function.
3. **Authentication → URL Configuration**
   - Site URL: `https://mani841.github.io/money-management/`
   - Redirect URLs: `https://mani841.github.io/money-management/**` and `http://localhost:5173/**`
4. **Authentication → Sign In / Providers → Email**: keep *Confirm email* on; set minimum password length to 8.
5. **Project Settings → API Keys**: copy the **Project URL** and the **publishable key** (or legacy *anon* key) into `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (`.env` for local dev, `.env.production` for the deployed build). These two values are public by design. **Never** put the *secret* / *service_role* key in this app.
6. Supabase's built-in email sender is rate-limited and meant for testing. Before inviting real users, set up custom SMTP under **Authentication → Emails → SMTP Settings**.

How data sync works: on login the app loads the user's saved plan; edits are saved automatically ~1.5 s after the last change. If this browser holds a plan from before accounts existed, the user is asked whether to import it. Signing out clears the plan from the browser so the next person on a shared computer can't see it.

### Admin dashboard

The Admin page shows sign-up totals, weekly sign-ups and the account list (email, joined, last login, last saved, confirmed). It can be exported as CSV. It shows **account activity only**: nothing on it can read anyone's plan.

1. **SQL Editor** → run [`supabase/admin.sql`](supabase/admin.sql). It creates a private `admins` table and the `is_admin()`, `admin_stats()` and `admin_users()` functions, which refuse anyone who isn't an admin.
2. Make yourself an admin by running this query in the **SQL Editor**, with the email you registered with. Don't commit your email to this repo.
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com' on conflict do nothing;
   ```
3. Reload the app. An **Admin** link appears under your email in the sidebar.

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` tests, builds and deploys the app on every push to `main` (or manually from the **Actions** tab).

One-time setup: in the repo go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

The live site is **https://mani841.github.io/money-management/**. No API key is included in the public build; visitors add their own free Alpha Vantage key in the app.

## Project structure

```
.github/workflows/  GitHub Pages deployment
src/
  App.tsx            layout: left sidebar + routes
  nav.ts             sidebar sections and pages (lazy-loaded)
  pages/             one file per page
  components/        UI pieces (cards, Term tooltip, Monte Carlo card, …)
  lib/               pure logic — finance, debt, tax, cash flow, backtest, Monte Carlo, rebalance, harvest, market API
  data/              instruments, allocations, 2026 tax tables, tax tips, techniques, stories, personas, glossary
  store/             Zustand store (cached in localStorage, synced to the user's account)
  auth/              Supabase auth provider, sign-in state and data sync
supabase/schema.sql  database table, row-level security, delete-account function
supabase/admin.sql   admin list + admin-only stats functions (no access to plans)
tests/               Vitest unit tests for everything in lib/ and data rules
docs/CONVERSATION.md how this project was planned and built
```

## Content rules

- **Tax figures** (`src/data/tax/2026.ts`) come from IRS.gov releases linked in the file. Add a new year file to update. The single-filer 15%→20% capital-gains threshold is marked `TODO verify`.
- **Real-life stories** (`src/data/stories.ts`) are summarised in our own words from public reporting, each with a required `sourceUrl` (enforced by a test). No photos, invented quotes, or implied endorsement.
- **Personas** (`src/data/personas.ts`) are fictional and always labelled "Illustrative example".
- **Book-inspired ideas** (*Rich Dad Poor Dad*, *Cashflow Quadrant*) are paraphrased and cited by title only, with a "Balanced view" where advice is debated.

## Tech

Vite · React · TypeScript · Tailwind CSS · Recharts · Zustand · React Router · Vitest
