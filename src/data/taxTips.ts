// Legal ways to reduce US taxes (tax avoidance, never evasion). General education — rules have
// income limits and exceptions; confirm details on IRS.gov or with a tax professional.
import { CURRENT_TAX_YEAR as T } from './tax/2026'
import type { TaxProfile } from '../store/usePlanStore'

export type TipCategory = 'Retirement' | 'Health' | 'Education & family' | 'Investing' | 'Giving' | 'Deductions & credits' | 'Self-employed'

export interface TipContext {
  profile: TaxProfile
  marginal: number // ordinary marginal rate
}

export interface TaxTip {
  id: string
  category: TipCategory
  title: string
  body: string
  /** Show only when this returns true (omit = applies to everyone). */
  appliesIf?: (p: TaxProfile) => boolean
  /** Rough annual federal savings, if it can be estimated. */
  estimate?: (c: TipContext) => number
  link?: string // in-app route
}

const usd = (n: number) => `$${n.toLocaleString('en-US')}`

export const TAX_TIPS: TaxTip[] = [
  // Retirement
  { id: 'match', category: 'Retirement', title: 'Always get the full 401(k) employer match', body: 'Contribute at least enough to get the whole match — it is an instant 50–100% return on those dollars, before any tax benefit.', appliesIf: (p) => p.employerMatch, link: '/start/accounts' },
  { id: '401k', category: 'Retirement', title: `Max out pre-tax 401(k) (${usd(T.limits.k401)} limit)`, body: 'Traditional 401(k) contributions lower your taxable income now and grow tax-deferred until retirement.', estimate: (c) => T.limits.k401 * c.marginal, link: '/tax/calculator' },
  { id: 'catchup', category: 'Retirement', title: 'Use catch-up contributions at 50+', body: `Age 50+ can add ${usd(T.limits.k401CatchUp50)} more to a 401(k) and ${usd(T.limits.iraCatchUp50)} more to an IRA. (Higher earners may have to make 401(k) catch-ups as Roth.)`, appliesIf: (p) => p.age50, estimate: (c) => T.limits.k401CatchUp50 * c.marginal },
  { id: 'roth', category: 'Retirement', title: `Fund a Roth IRA (${usd(T.limits.ira)} limit)`, body: 'No deduction today, but all growth and qualified withdrawals in retirement are tax-free. Income limits apply to direct contributions.', link: '/start/accounts' },
  { id: 'tradira', category: 'Retirement', title: 'Deduct a traditional IRA contribution', body: 'If you (and a spouse) have no workplace plan, or your income is under the limit, traditional IRA contributions are deductible.', estimate: (c) => T.limits.ira * c.marginal },
  { id: 'backdoor', category: 'Retirement', title: 'Backdoor Roth IRA for high earners', body: 'Earn too much for a Roth? Contribute to a non-deductible traditional IRA, then convert it to Roth. Watch the pro-rata rule if you have other pre-tax IRA money.' },
  { id: 'mega', category: 'Retirement', title: 'Mega backdoor Roth', body: 'Some 401(k) plans allow after-tax contributions beyond the normal limit plus in-plan Roth conversions — potentially tens of thousands more in tax-free growth. Check your plan documents.', appliesIf: (p) => p.employerMatch },
  { id: 'conversion', category: 'Retirement', title: 'Roth conversions in low-income years', body: 'A year between jobs, a sabbatical, or early retirement can be a cheap time to convert traditional IRA money to Roth at a low bracket.' },
  { id: 'savers', category: 'Retirement', title: "Saver's Credit", body: 'Lower and moderate earners who contribute to a retirement account may get a credit of 10–50% of the first $2,000 contributed — a credit, not just a deduction.' },

  // Health
  { id: 'hsa', category: 'Health', title: `Max your HSA (${usd(T.limits.hsaSelf)} self / ${usd(T.limits.hsaFamily)} family)`, body: 'The only triple tax advantage: deductible going in, tax-free growth, tax-free out for medical costs. Payroll contributions also skip FICA tax.', appliesIf: (p) => p.hdhp, estimate: (c) => T.limits.hsaSelf * c.marginal },
  { id: 'hsainvest', category: 'Health', title: 'Invest your HSA and keep receipts', body: 'Pay medical bills out of pocket, invest the HSA in index funds, and save receipts — you can reimburse yourself tax-free years later.', appliesIf: (p) => p.hdhp },
  { id: 'fsa', category: 'Health', title: 'Healthcare FSA for predictable costs', body: 'Pay for glasses, dental work and prescriptions with pre-tax dollars. Most of it is use-it-or-lose-it, so estimate carefully.', appliesIf: (p) => !p.hdhp },
  { id: 'dcfsa', category: 'Health', title: 'Dependent care FSA', body: 'Pay for daycare, preschool or summer day camp with pre-tax money through your employer.', appliesIf: (p) => p.kids },

  // Education & family
  { id: '529', category: 'Education & family', title: '529 education savings plan', body: 'Tax-free growth for education. Many states also give a state income tax deduction. Unused funds can roll to the beneficiary’s Roth IRA, within limits.', appliesIf: (p) => p.kids },
  { id: 'ctc', category: 'Education & family', title: 'Claim the Child Tax Credit', body: 'A dollar-for-dollar credit per qualifying child under 17. Make sure each child has a valid SSN.', appliesIf: (p) => p.kids },
  { id: 'edu', category: 'Education & family', title: 'Education credits (AOTC / Lifetime Learning)', body: 'Paying college or course tuition for yourself or a dependent may qualify for a credit worth up to $2,500 per student (AOTC).' },
  { id: 'sli', category: 'Education & family', title: 'Student loan interest deduction', body: 'Deduct up to $2,500 of student loan interest even if you take the standard deduction (income limits apply).', appliesIf: (p) => p.studentLoans, estimate: (c) => 2_500 * c.marginal },

  // Investing
  { id: 'ltcg', category: 'Investing', title: 'Hold investments more than one year', body: 'Gains on assets held over 365 days are taxed at 0/15/20% instead of your ordinary rate (up to 37%). Waiting a few weeks can cut the tax a lot.', appliesIf: (p) => p.investsTaxable, link: '/tax/calculator' },
  { id: 'tlh', category: 'Investing', title: 'Tax-loss harvesting', body: 'Sell losing positions to offset gains, plus up to $3,000 of ordinary income a year; extra losses carry forward. Do not buy the same or a substantially identical security within 30 days before or after (wash-sale rule).', appliesIf: (p) => p.investsTaxable },
  { id: 'zero', category: 'Investing', title: 'Harvest gains in the 0% bracket', body: 'If your taxable income is low enough, long-term gains are taxed at 0%. Sell and immediately rebuy to reset your cost basis higher — tax-free.', appliesIf: (p) => p.investsTaxable },
  { id: 'location', category: 'Investing', title: 'Asset location', body: 'Hold tax-inefficient investments (bonds, REITs) in 401(k)/IRA accounts and tax-efficient stock index ETFs in taxable accounts.', appliesIf: (p) => p.investsTaxable },
  { id: 'etf', category: 'Investing', title: 'Prefer low-turnover index ETFs in taxable accounts', body: 'Index ETFs rarely distribute capital gains, so you control when you pay tax. Actively managed funds often send you a surprise tax bill.', appliesIf: (p) => p.investsTaxable },
  { id: 'tbills', category: 'Investing', title: 'T-bills for cash in high-tax states', body: 'Treasury interest is exempt from state and local income tax — often better after tax than a CD or savings account in states like CA or NY.' },
  { id: 'munis', category: 'Investing', title: 'Municipal bonds in high brackets', body: 'Muni bond interest is generally federal-tax-free (and state-free for in-state bonds). Usually worth it from the 32% bracket up.', appliesIf: (p) => p.investsTaxable },
  { id: 'ibonds', category: 'Investing', title: 'I-Bonds defer tax', body: 'Interest is not taxed until you cash out (and never by your state). Tax-free if used for qualified education in some cases.' },

  // Giving
  { id: 'stockgift', category: 'Giving', title: 'Donate appreciated stock, not cash', body: 'Give shares held over a year directly to charity: you avoid capital-gains tax and (if you itemize) deduct the full market value.', appliesIf: (p) => p.charity, link: '/tax/calculator' },
  { id: 'daf', category: 'Giving', title: 'Bunch donations with a donor-advised fund', body: 'Put several years of giving into a DAF in one year to itemize that year, then take the standard deduction in the others.', appliesIf: (p) => p.charity },
  { id: 'qcd', category: 'Giving', title: 'Qualified charitable distributions (age 70½+)', body: 'Give directly from an IRA to charity; it counts toward required distributions and is excluded from income.', appliesIf: (p) => p.age50 && p.charity },

  // Deductions & credits
  { id: 'itemize', category: 'Deductions & credits', title: 'Check standard vs itemized every year', body: `Itemize only if mortgage interest, state/local taxes, and donations exceed the standard deduction (${usd(T.standardDeduction.single)} single / ${usd(T.standardDeduction.mfj)} joint in ${T.year}).`, appliesIf: (p) => p.homeowner || p.charity },
  { id: 'withhold', category: 'Deductions & credits', title: 'Fix your withholding', body: 'A big refund is an interest-free loan to the government. Adjust your W-4 so that money is invested through the year instead.' },

  // Self-employed
  { id: 'solo', category: 'Self-employed', title: 'Solo 401(k) or SEP IRA', body: 'Self-employed people can shelter far more than an employee — as both employer and employee in a Solo 401(k).', appliesIf: (p) => p.selfEmployed, estimate: (c) => T.limits.k401 * c.marginal },
  { id: 'qbi', category: 'Self-employed', title: 'Qualified business income (QBI) deduction', body: 'Many pass-through business owners can deduct up to 20% of qualified business income. Limits apply at higher incomes and for some service businesses.', appliesIf: (p) => p.selfEmployed },
  { id: 'office', category: 'Self-employed', title: 'Home office and business expenses', body: 'A space used regularly and only for business, plus equipment, software, mileage and a share of phone/internet, may be deductible. Keep records.', appliesIf: (p) => p.selfEmployed },
  { id: 'sehealth', category: 'Self-employed', title: 'Self-employed health insurance deduction', body: 'Premiums for you and your family are generally deductible if you are not eligible for an employer plan.', appliesIf: (p) => p.selfEmployed },
]

export const TIP_CATEGORIES: TipCategory[] = ['Retirement', 'Health', 'Education & family', 'Investing', 'Giving', 'Deductions & credits', 'Self-employed']
