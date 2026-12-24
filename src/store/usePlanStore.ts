import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { INSTRUMENTS } from '../data/instruments'
import type { Profile } from '../lib/allocation'

export interface Debt {
  id: string
  name: string
  balance: number
  apr: number
  minPayment: number
}

export interface Goal {
  id: string
  name: string
  target: number
  targetDate: string // YYYY-MM
  saved: number
  monthly: number
}

export interface BudgetLine {
  id: string
  name: string
  amount: number
  kind: 'need' | 'want' | 'saving'
}

export type FilingStatus = 'single' | 'mfj'

export interface TaxProfile {
  selfEmployed: boolean
  kids: boolean
  hdhp: boolean // high-deductible health plan → HSA eligible
  charity: boolean
  age50: boolean
  employerMatch: boolean
  homeowner: boolean
  studentLoans: boolean
  investsTaxable: boolean
}

/** Something you own or owe, with its monthly cash flow (+ puts money in your pocket, − takes it out). */
export interface CashItem {
  id: string
  name: string
  kind: 'asset' | 'liability' // standard accounting view
  value: number
  monthlyCashFlow: number
}

export type IncomeType = 'earned' | 'passive' | 'portfolio'
export type Quadrant = 'E' | 'S' | 'B' | 'I' // employee, self-employed, business owner, investor

export interface IncomeLine {
  id: string
  name: string
  amount: number // monthly
  type: IncomeType
  quadrant: Quadrant
}

export interface Challenges {
  weeks52: boolean[]
  noSpendMonth: string // YYYY-MM
  noSpendDays: boolean[]
  raiseAmount: number
}

export type AccountType = 'taxable' | 'traditional' | 'roth'

/** One purchase of a security (a tax lot). */
export interface Lot {
  id: string
  ticker: string
  shares: number
  costPerShare: number
  buyDate: string // YYYY-MM-DD
  account: AccountType
  assetClass: string // instrument id from data/instruments
}

export interface NetWorthSnapshot {
  month: string // YYYY-MM
  assets: number
  liabilities: number
}

interface PlanState {
  amount: number
  monthly: number
  years: number
  inflation: number
  feeRate: number
  monthlyExpenses: number
  monthlyIncome: number
  returns: Record<string, number>
  profile: Profile | null
  debts: Debt[]
  goals: Goal[]
  budget: BudgetLine[]
  filingStatus: FilingStatus
  grossIncome: number
  taxProfile: TaxProfile
  items: CashItem[]
  incomes: IncomeLine[]
  challenges: Challenges
  lots: Lot[]
  snapshots: NetWorthSnapshot[]
  set: (patch: Partial<Omit<PlanState, 'set' | 'setReturn' | 'resetReturns'>>) => void
  setReturn: (id: string, r: number) => void
  resetReturns: () => void
}

const defaultReturns = () => Object.fromEntries(INSTRUMENTS.map((i) => [i.id, i.expectedReturn]))

export const newId = () => Math.random().toString(36).slice(2, 10)

/** Everything the user enters (no functions) — what gets saved locally and to their account. */
export type PlanData = Omit<PlanState, 'set' | 'setReturn' | 'resetReturns'>

/** A fresh, default plan. */
export function initialData(): PlanData {
  return {
    amount: 10_000,
    monthly: 300,
    years: 20,
    inflation: 0.03,
    feeRate: 0.0005,
    monthlyExpenses: 3_000,
    monthlyIncome: 5_000,
    returns: defaultReturns(),
    profile: null,
    debts: [],
    goals: [],
    budget: [
      { id: 'rent', name: 'Rent / mortgage', amount: 1500, kind: 'need' },
      { id: 'food', name: 'Groceries', amount: 400, kind: 'need' },
      { id: 'util', name: 'Utilities & phone', amount: 250, kind: 'need' },
      { id: 'fun', name: 'Dining & entertainment', amount: 400, kind: 'want' },
      { id: 'save', name: 'Investing', amount: 300, kind: 'saving' },
    ],
    filingStatus: 'single',
    grossIncome: 85_000,
    taxProfile: {
      selfEmployed: false,
      kids: false,
      hdhp: false,
      charity: false,
      age50: false,
      employerMatch: true,
      homeowner: false,
      studentLoans: false,
      investsTaxable: true,
    },
    items: [
      { id: 'bro', name: 'Index fund portfolio', kind: 'asset', value: 10_000, monthlyCashFlow: 15 },
      { id: 'car', name: 'Car (with loan)', kind: 'asset', value: 18_000, monthlyCashFlow: -450 },
      { id: 'cc', name: 'Credit card balance', kind: 'liability', value: 2_000, monthlyCashFlow: -60 },
    ],
    incomes: [{ id: 'job', name: 'Salary (after tax)', amount: 5_000, type: 'earned', quadrant: 'E' }],
    challenges: { weeks52: Array(52).fill(false), noSpendMonth: '', noSpendDays: Array(31).fill(false), raiseAmount: 5_000 },
    lots: [],
    snapshots: [],
  }
}

export const DATA_KEYS = Object.keys(initialData()) as (keyof PlanData)[]

/** Extract just the data fields from the store state. */
export function pickData(state: PlanData): PlanData {
  return Object.fromEntries(DATA_KEYS.map((k) => [k, state[k]])) as unknown as PlanData
}

/**
 * Combine saved data with current defaults: fields added in newer app versions get their
 * default, unknown fields are dropped, and new instruments keep their default return.
 */
export function mergeData(saved: unknown): PlanData {
  const base = initialData()
  const p = (saved && typeof saved === 'object' ? saved : {}) as Partial<PlanData>
  const out = { ...base }
  for (const k of DATA_KEYS) if (p[k] !== undefined) (out as Record<string, unknown>)[k] = p[k]
  out.returns = { ...base.returns, ...(p.returns ?? {}) }
  return out
}

export const usePlanStore = create<PlanState>()(
  persist(
    (set) => ({
      ...initialData(),
      set: (patch) => set(patch),
      setReturn: (id, r) => set((s) => ({ returns: { ...s.returns, [id]: r } })),
      resetReturns: () => set({ returns: defaultReturns() }),
    }),
    {
      name: 'money-plan-v1',
      // Keep defaults for any instrument added after the user's data was saved.
      merge: (persisted, current) => ({ ...current, ...mergeData(persisted) }),
      partialize: (state) => pickData(state),
    },
  ),
)
