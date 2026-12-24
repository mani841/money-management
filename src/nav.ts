import { lazy, type ComponentType } from 'react'

const AccountPriority = lazy(() => import('./pages/AccountPriority'))
const Budget = lazy(() => import('./pages/Budget'))
const DebtVsInvest = lazy(() => import('./pages/DebtVsInvest'))
const EmergencyFund = lazy(() => import('./pages/EmergencyFund'))
const GoalPlanner = lazy(() => import('./pages/GoalPlanner'))
const Goals = lazy(() => import('./pages/Goals'))
const Milestones = lazy(() => import('./pages/Milestones'))
const RiskProfile = lazy(() => import('./pages/RiskProfile'))
const Simulator = lazy(() => import('./pages/Simulator'))
const TaxTips = lazy(() => import('./pages/TaxTips'))
const TaxCalculator = lazy(() => import('./pages/TaxCalculator'))
const Techniques = lazy(() => import('./pages/Techniques'))
const Stories = lazy(() => import('./pages/Stories'))
const Personas = lazy(() => import('./pages/Personas'))
const Challenges = lazy(() => import('./pages/Challenges'))
const FinancialStatement = lazy(() => import('./pages/FinancialStatement'))
const FreedomDay = lazy(() => import('./pages/FreedomDay'))
const LuxuryCheck = lazy(() => import('./pages/LuxuryCheck'))
const IncomeMix = lazy(() => import('./pages/IncomeMix'))
const Quiz = lazy(() => import('./pages/Quiz'))
const Glossary = lazy(() => import('./pages/Glossary'))
const Backtest = lazy(() => import('./pages/Backtest'))
const LumpVsDca = lazy(() => import('./pages/LumpVsDca'))
const StressTest = lazy(() => import('./pages/StressTest'))
const Holdings = lazy(() => import('./pages/Holdings'))
const Rebalance = lazy(() => import('./pages/Rebalance'))
const NetWorth = lazy(() => import('./pages/NetWorth'))
const Harvesting = lazy(() => import('./pages/Harvesting'))

export interface NavPage {
  path: string
  label: string
  Component: ComponentType
}

export interface NavGroup {
  label: string
  pages: NavPage[]
}

export const NAV: NavGroup[] = [
  {
    label: 'Start Here',
    pages: [
      { path: '/start/emergency', label: 'Emergency fund', Component: EmergencyFund },
      { path: '/start/debt', label: 'Debt vs invest', Component: DebtVsInvest },
      { path: '/start/budget', label: 'Budget 50/30/20', Component: Budget },
      { path: '/start/accounts', label: 'Account priority', Component: AccountPriority },
    ],
  },
  {
    label: 'Grow $10k',
    pages: [
      { path: '/grow/simulator', label: 'Simulator', Component: Simulator },
      { path: '/grow/risk', label: 'Risk profile', Component: RiskProfile },
    ],
  },
  {
    label: 'Plan',
    pages: [
      { path: '/plan/goals', label: 'Goals', Component: Goals },
      { path: '/plan/goal-planner', label: 'Goal planner', Component: GoalPlanner },
      { path: '/plan/milestones', label: 'Millionaire timeline', Component: Milestones },
    ],
  },
  {
    label: 'Backtest',
    pages: [
      { path: '/backtest/history', label: 'Backtest', Component: Backtest },
      { path: '/backtest/lump-vs-dca', label: 'Lump sum vs DCA', Component: LumpVsDca },
      { path: '/backtest/stress', label: 'Crash stress test', Component: StressTest },
    ],
  },
  {
    label: 'Portfolio',
    pages: [
      { path: '/portfolio/holdings', label: 'Tracker', Component: Holdings },
      { path: '/portfolio/rebalance', label: 'Rebalance', Component: Rebalance },
      { path: '/portfolio/net-worth', label: 'Net worth', Component: NetWorth },
    ],
  },
  {
    label: 'Tax',
    pages: [
      { path: '/tax/tips', label: 'Tax-saving tips', Component: TaxTips },
      { path: '/tax/calculator', label: 'Tax calculator', Component: TaxCalculator },
      { path: '/tax/harvesting', label: 'Loss harvesting', Component: Harvesting },
    ],
  },
  {
    label: 'Inspire',
    pages: [
      { path: '/inspire/techniques', label: 'Techniques', Component: Techniques },
      { path: '/inspire/stories', label: 'Real stories', Component: Stories },
      { path: '/inspire/personas', label: 'Example journeys', Component: Personas },
      { path: '/inspire/challenges', label: 'Challenges', Component: Challenges },
    ],
  },
  {
    label: 'Cash Flow',
    pages: [
      { path: '/cashflow/statement', label: 'Financial statement', Component: FinancialStatement },
      { path: '/cashflow/freedom', label: 'Freedom Day', Component: FreedomDay },
      { path: '/cashflow/luxury', label: 'Luxury check', Component: LuxuryCheck },
      { path: '/cashflow/income', label: 'Income mix', Component: IncomeMix },
      { path: '/cashflow/quiz', label: 'Financial IQ quiz', Component: Quiz },
    ],
  },
  {
    label: 'Learn',
    pages: [{ path: '/learn/glossary', label: 'Glossary', Component: Glossary }],
  },
]
