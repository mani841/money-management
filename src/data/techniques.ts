export interface Technique {
  id: string
  name: string
  summary: string
  steps: string[]
  tryIt: { label: string; path: string }
}

export const TECHNIQUES: Technique[] = [
  {
    id: 'pyf',
    name: 'Pay yourself first',
    summary: 'Move money to savings and investments the day you are paid — before bills or spending — so saving never depends on what is left over.',
    steps: ['Pick a percentage (start with 10%).', 'Set an automatic transfer for payday.', 'Raise it by 1% every few months.'],
    tryIt: { label: 'Set a monthly amount', path: '/plan/goal-planner' },
  },
  {
    id: '503020',
    name: 'The 50/30/20 budget',
    summary: 'A simple split of take-home pay: about 50% needs, 30% wants, 20% savings and extra debt payments.',
    steps: ['List your monthly take-home pay.', 'Tag each expense as need or want.', 'Trim wants until savings reach 20%.'],
    tryIt: { label: 'Open the budget', path: '/start/budget' },
  },
  {
    id: 'zero',
    name: 'Zero-based budgeting',
    summary: 'Give every dollar a job until income minus planned spending, saving and debt payments equals zero. Nothing is “left over” to drift away.',
    steps: ['Start with this month’s income.', 'Assign every dollar to a category, including saving.', 'Adjust mid-month instead of overspending.'],
    tryIt: { label: 'Open the budget', path: '/start/budget' },
  },
  {
    id: 'sinking',
    name: 'Sinking funds',
    summary: 'Save a little each month for known, irregular costs — car repairs, gifts, travel, insurance — so they stop being “emergencies.”',
    steps: ['List costs that come once or twice a year.', 'Divide each by the months until it is due.', 'Keep them in separate labelled savings buckets.'],
    tryIt: { label: 'Create goals', path: '/plan/goals' },
  },
  {
    id: 'avalanche',
    name: 'Debt avalanche vs snowball',
    summary: 'Pay minimums on everything, then throw extra money at one debt: highest interest first (avalanche, cheapest) or smallest balance first (snowball, quick wins).',
    steps: ['List every debt with balance and APR.', 'Choose the order.', 'When one is paid off, roll its payment into the next.'],
    tryIt: { label: 'Compare both', path: '/start/debt' },
  },
  {
    id: 'wait',
    name: 'The 24-hour / 30-day rule',
    summary: 'Wait 24 hours before any non-essential purchase, and 30 days for big ones. Most impulse wants fade.',
    steps: ['Add the item to a wish list with the date.', 'Revisit after the waiting period.', 'If you still want it, check what it costs in invested money.'],
    tryIt: { label: 'Run a luxury check', path: '/cashflow/luxury' },
  },
  {
    id: 'creep',
    name: 'Beat lifestyle creep',
    summary: 'When income rises, spending quietly rises with it. Save at least half of every raise and you still feel the upgrade.',
    steps: ['Before the raise hits, decide the split.', 'Increase your automatic investment the same day.', 'Enjoy the other half guilt-free.'],
    tryIt: { label: 'Raise challenge', path: '/inspire/challenges' },
  },
  {
    id: 'kakeibo',
    name: 'Kakeibo (household ledger)',
    summary: 'A Japanese journaling method: write down spending by hand and reflect each month on four questions — How much do I have? How much do I want to save? How much am I spending? How can I improve?',
    steps: ['Write the four questions at the start of each month.', 'Log every purchase by hand.', 'Review at month end and set one improvement.'],
    tryIt: { label: 'Review your budget', path: '/start/budget' },
  },
  {
    id: 'fire',
    name: 'FIRE and the 4% rule',
    summary: 'Financial independence: when investments can cover your expenses. A common rule of thumb is a portfolio of about 25× yearly expenses (withdrawing ~4% a year).',
    steps: ['Total your yearly expenses.', 'Multiply by 25 — that is your FI number.', 'Track passive income against expenses.'],
    tryIt: { label: 'Find your Freedom Day', path: '/cashflow/freedom' },
  },
  {
    id: 'emergency',
    name: 'Emergency fund first',
    summary: 'Keep 3–6 months of essential expenses in cash so a surprise never forces you to sell investments or use a credit card.',
    steps: ['Total essential monthly costs.', 'Multiply by 3–6.', 'Park it in a high-yield savings account.'],
    tryIt: { label: 'Check your fund', path: '/start/emergency' },
  },
  {
    id: 'index',
    name: 'Own the whole market',
    summary: 'Low-cost index funds spread your money across hundreds of companies, keep fees tiny, and beat most stock pickers over long periods.',
    steps: ['Pick a broad, low-fee index ETF.', 'Invest automatically every month.', 'Ignore the news; rebalance yearly.'],
    tryIt: { label: 'Simulate growth', path: '/grow/simulator' },
  },
  {
    id: 'assets',
    name: 'Buy assets before luxuries',
    summary: 'Build things that pay you (investments, a business) first, and let their income pay for the extras later.',
    steps: ['List what you own by monthly cash flow.', 'Direct surplus money to the asset column.', 'Fund big wants from asset income.'],
    tryIt: { label: 'See your cash flow', path: '/cashflow/statement' },
  },
]
