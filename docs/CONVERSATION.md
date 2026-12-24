# How this project was built

This app was planned and built in one conversation between the project owner and Claude Code (an AI coding assistant). This file records what was asked at each step, what was decided and why, and what was built, so anyone working on the repo can follow the reasoning. The owner's requests are quoted as written; the rest is a summary.

---

## 1. The idea

> "I am planning to create the new project - for the money management. in the project give me idea if anyone have 10,000 what are they ways increase it? give me idea how to build - suggestion"

**Clarifying questions and answers**

| Question | Answer |
|---|---|
| Which market / currency? | **USA (USD)** |
| What kind of app? | **Web app** (React + Vite, no backend to start) |
| First-version features? | Growth simulator · Risk-based allocation · SIP / goal planner · Live stock data |

**Ways to grow $10,000 that the app covers:** emergency fund in a high-yield savings account · T-bills / CDs · I-Bonds · bond index ETFs · S&P 500 and total-market index ETFs · international ETFs · Roth IRA (account type) · individual stocks (small share) · gold ETFs · REITs · crypto (0–5% at most) · paying off high-interest debt (a guaranteed return).

**Stack chosen:** Vite + React + TypeScript, Tailwind CSS, Recharts, Zustand (saved in localStorage), Vitest, Alpha Vantage for market data.

## 2. More feature ideas

> "any other idea to add in this project?"

Claude proposed four groups of ideas, and the owner chose **all** of them:

- **Before investing:** debt vs invest, emergency fund check, budget tracker (50/30/20), account priority guide
- **Projections:** inflation and fee impact, Monte Carlo ranges, lump sum vs DCA, crash stress test
- **Tracking:** portfolio tracker, rebalancing alerts, multi-goal dashboard, net worth history
- **Extras:** glossary tooltips, millionaire timeline, CSV/PDF export *(an AI money coach was offered and not selected)*

## 3. Tax saving

> "shall we add the tax saving tips? or how many ways to spend or avoid tax?"

Added a **Tax** section covering **legal tax reduction only** (avoidance, never evasion), with a "not tax advice" disclaimer:

- Retirement accounts: 401(k) match, pre-tax and Roth 401(k), IRAs, backdoor and mega-backdoor Roth, Roth conversions
- HSA, FSA, dependent-care FSA, 529 plans
- Investing: hold over a year, tax-loss harvesting (wash-sale rule), harvesting gains in the 0% bracket, asset location, tax-efficient ETFs, T-bills, municipal bonds, I-Bonds
- Giving: donating appreciated stock, donor-advised funds, bunching deductions, qualified charitable distributions
- Credits and deductions; self-employed options (Solo 401(k), SEP IRA, QBI, home office)

## 4. Motivation with real-life examples

> "money management techniques with live person example to motivate the customer? shall we add similar idea also? pls review and provide"

Added an **Inspire** section with these safeguards:

- **Real people:** only publicly documented stories, summarised in our own words, each linked to a news source. No photos, no invented quotes, no implied endorsement.
- **Fictional personas:** always labelled "Illustrative example".
- **Customer testimonials:** left out of v1. They would need a backend and each person's consent, and placeholder testimonials would look fake.

Content: 12 techniques (pay yourself first, 50/30/20, zero-based budgeting, sinking funds, avalanche/snowball, the 24-hour and 30-day rules, lifestyle creep, Kakeibo, FIRE / 4% rule, and more). Stories of Ronald Read, Grace Groner, Sylvia Bloom, Anne Scheiber and Warren Buffett, plus Antoine Walker as a cautionary tale. Each story has a "What if you did the same?" calculator. Also savings challenges with badges.

## 5. Ideas from *Rich Dad Poor Dad*

> "based on book - rich dad and poor dad shall we bring some additional feature in our project?"

Added a **Cash Flow** section. The ideas are paraphrased, the book is cited by title only, no brand, logos or diagrams are used, and the book's board game is not recreated. A **"Balanced view"** note appears where the advice is debated (leverage, "your house is not an asset").

- Asset vs liability classifier: cash-flow view and standard accounting view, side by side
- Personal financial statement (income statement + balance sheet) and the user's own cash-flow pattern
- Freedom Day: when passive income covers expenses
- Luxury check: the capital needed for an asset's income to pay for a want
- Income mix (employee / self-employed / business owner / investor, from *Cashflow Quadrant*)
- Financial IQ quiz

The plan was approved at this point, and building began.

## 6. Build log

| Step | Request | Built |
|---|---|---|
| 1 | Plan approved | Project scaffold, finance math with tests, **Start Here**, **Grow $10k**, **Plan** |
| 2 | "continue with Tax, Inspire and Cash Flow tabs" | Tax tips and calculator (2026 IRS figures, verified on IRS.gov), Inspire pages (story sources verified), Cash Flow pages |
| 3 | "continue with Backtest and Portfolio tabs" | Alpha Vantage client with caching and demo mode, backtest, lump sum vs DCA, crash stress test, portfolio tracker, rebalancing, net worth, tax-loss harvesting |
| 4 | "continue with Monte Carlo, glossary and export … shall we use left side as a link - instead of header link?" | Monte Carlo ranges in the Simulator, glossary page and tooltips, CSV downloads, Save as PDF, and the **left sidebar** navigation that replaced the top header |

### Decisions worth knowing

- **Tax data** is in `src/data/tax/2026.ts`, with IRS source links. Only *Single* and *Married filing jointly* are supported, because head-of-household brackets weren't verified. The single-filer 15%→20% capital-gains threshold is marked `TODO verify`.
- **Market data:** free Alpha Vantage keys allow about 25 requests a day, so responses are cached. The `demo` key only works for IBM. Older stand-in funds are used where needed so the 2008 crash can be tested (e.g. EFA for VXUS, SHY for T-bills).
- **Monte Carlo** draws monthly log-returns whose median matches the deterministic projection. It uses a seeded random generator, so results are stable and testable.
- **PDF export** uses the browser's print dialog with print styles. It replaced the originally planned jsPDF + html2canvas, because html2canvas can't read the `oklch()` colours Tailwind v4 uses, and printing keeps the text selectable.
- **The API key is visible in the browser.** That's acceptable for personal use; add a server-side proxy before publishing.

## 7. Repository

> "I created the new repo - once complete the code - commit. https://github.com/mani841/money-management
> pls add the MD file this conversion and commit."

This file, plus the README, was added and committed with the code.

## 8. GitHub Pages

> "deploy it to GitHub Pages"

- A GitHub Actions workflow tests, builds and deploys the app on every push to `main`.
- The build uses relative asset paths so it works under `/money-management/`.
- The repo had to be made public, because the free GitHub plan only hosts Pages sites from public repos.
- Pages also had to be enabled (Source: GitHub Actions).
- The live site is https://mani841.github.io/money-management/

## 9. User accounts

> "shall we create the register page and user login details - so that each of them record the data and monitor?"

| Question | Answer |
|---|---|
| Backend | **Supabase** (auth + Postgres, free tier; works with a static GitHub Pages site) |
| Sign-in | **Email + password** (with email confirmation and password reset). Guest mode wasn't chosen, so **login is required**. |

**Built:**
- Register, Log in, Forgot password and Change password pages, plus **My account** (export data as JSON, sign out, delete account).
- Each user's whole plan is stored as one JSON row in `user_data`. Row-level security means a user can only ever touch their own row, and there's a size limit on the row.
- Edits auto-save to the account about 1.5 s after the last change. The sidebar shows the save status.
- **Shared-computer safety:**
  - local data is tagged with its owner;
  - signing out wipes it;
  - one user's data is never loaded into another user's account;
  - a plan saved before accounts existed is only imported if the user says yes.
- Login uses PKCE: the email-link code arrives in the query string, which doesn't clash with the app's `#/` routes.

**Hooked up:**
- The user created the Supabase project and ran `supabase/schema.sql`.
- `.env.production` holds the project URL and the **publishable** key. Both are public by design. The secret key is never used in the app.
- Checked with the publishable key and no signed-in user: reading, inserting and calling `delete_my_account` are all refused ("permission denied"). Email confirmation is on.

## 10. Admin dashboard

> "Shall we create the admin account to monitor or how many user register details?"

| Question | Answer |
|---|---|
| How to monitor | An **in-app Admin page**, instead of using only the Supabase dashboard |
| What the admin sees | **Totals plus the account list**: email, joined, last login, last saved, confirmed. **No financial details**, so the promise that "only you can read" your plan still holds |

**Built:**
- `supabase/admin.sql`:
  - a private `admins` table that the app can't read or change;
  - `is_admin()`;
  - `admin_stats()` and `admin_users()`, which refuse anyone who isn't an admin. These run in the database, so no secret key is ever in the browser.
- Admins are added by hand in the Supabase SQL Editor, so the owner's email never goes into the repo.
- The Admin page shows:
  - stat tiles: registered, confirmed, saved a plan, active in the last 7 and 30 days, logged in during the last 7 days;
  - a chart of weekly sign-ups;
  - a searchable account table;
  - CSV download.
  The Admin link only shows for admins.
- The privacy note on the sign-up page now says the site owner can see each user's email and activity dates, but never their plan.
