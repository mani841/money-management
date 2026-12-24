// Real people, publicly documented. Rules: summarise in our own words, no invented quotes,
// no photos, no implied endorsement, and every entry must link to its source.
// Figures are "as reported" and sometimes differ between outlets — noted where they do.

export interface StoryStrategy {
  label: string
  rate: number // assumed annual return to apply to the user's own money
  years: number
}

export interface Story {
  id: string
  name: string
  who: string
  kind: 'success' | 'cautionary'
  summary: string
  habit: string
  lesson: string
  reported: string
  sourceName: string
  sourceUrl: string
  strategy?: StoryStrategy
}

export const STORIES: Story[] = [
  {
    id: 'read',
    name: 'Ronald Read',
    who: 'Gas-station attendant and part-time janitor, Vermont',
    kind: 'success',
    summary:
      'Read lived very modestly and, for more than five decades, kept buying shares of large, dividend-paying companies he understood — reportedly starting in 1959 — and reinvesting the dividends. His wealth surprised his town when his estate was revealed.',
    habit: 'Steady buying of blue-chip dividend stocks, reinvested and held for decades.',
    lesson: 'Ordinary income + patience + compounding can build extraordinary wealth.',
    reported: 'Estate reported at about $8 million; about $6 million left to a local hospital and library.',
    sourceName: 'NBC News',
    sourceUrl: 'https://www.nbcnews.com/news/us-news/vermont-ex-janitor-bequeaths-secret-millions-library-hospital-n301396',
    strategy: { label: 'Buy dividend stocks and reinvest for decades', rate: 0.09, years: 50 },
  },
  {
    id: 'groner',
    name: 'Grace Groner',
    who: 'Secretary at Abbott Laboratories, Illinois',
    kind: 'success',
    summary:
      'In 1935 Groner bought three shares of her employer’s stock for a total of about $180. She never sold, let the dividends reinvest, and lived simply. She left her fortune to her alma mater, Lake Forest College.',
    habit: 'Bought once, never sold, reinvested every dividend.',
    lesson: 'Time in the market matters more than the amount you start with.',
    reported: 'About $180 in 1935 grew to roughly $7 million by her death in 2010.',
    sourceName: 'Lake Forest College',
    sourceUrl: 'https://lakeforest.edu/news/alumna-grace-groner-31-gives-7-million-to-lake-forest-college',
    strategy: { label: 'Buy and hold, reinvest dividends', rate: 0.1, years: 40 },
  },
  {
    id: 'bloom',
    name: 'Sylvia Bloom',
    who: 'Legal secretary, New York',
    kind: 'success',
    summary:
      'Bloom worked at a law firm for decades. As reported, when her bosses bought stocks she would buy the same ones in smaller amounts for herself, and she held them quietly. After she died, her estate funded scholarships.',
    habit: 'Invested small amounts consistently and held them.',
    lesson: 'You don’t need a big salary — consistency and holding matter most.',
    reported: 'Gifts reported at $8.2 million, mostly for scholarships (some outlets put her fortune near $9 million).',
    sourceName: 'CBS New York',
    sourceUrl: 'https://www.cbsnews.com/newyork/news/legal-secretary-amasses-9-million-fortune-gives-most-of-it-to-students/',
    strategy: { label: 'Invest small amounts and hold', rate: 0.09, years: 40 },
  },
  {
    id: 'scheiber',
    name: 'Anne Scheiber',
    who: 'Retired IRS auditor, New York',
    kind: 'success',
    summary:
      'Scheiber retired on a modest salary and spent decades investing her savings in stocks of well-known companies, living frugally. She left her estate to Yeshiva University to fund scholarships for women.',
    habit: 'Frugal living, long-term stock ownership, reinvested dividends.',
    lesson: 'Compounding over 50 years turns modest savings into a fortune.',
    reported: 'About $22 million at her death in 1995. Starting amount reported as ~$5,000 (some accounts say ~$21,000).',
    sourceName: 'Deseret News (1995)',
    sourceUrl: 'https://www.deseret.com/1995/12/4/19208107/a-22-million-legacy-from-a-life-of-bitterness/',
    strategy: { label: 'Long-term stock investing', rate: 0.1, years: 50 },
  },
  {
    id: 'buffett',
    name: 'Warren Buffett',
    who: 'Investor, Omaha',
    kind: 'success',
    summary:
      'One of the most famous investors in history bought his Omaha house in 1958 for $31,500 and lived there for decades rather than upgrading as his wealth grew. He started investing as a boy, and most of his wealth came late in life — the power of compounding over a long time.',
    habit: 'Started early, lived below his means, held great businesses for the long term.',
    lesson: 'Start early and give compounding time — the biggest gains come in the later years.',
    reported: 'House bought in 1958 for $31,500.',
    sourceName: 'Fortune',
    sourceUrl: 'https://fortune.com/2025/04/03/billionaire-warren-buffett-calls-himself-cheap-lives-in-same-nebraska-house/',
    strategy: { label: 'Start early, hold for the long term', rate: 0.1, years: 45 },
  },
  {
    id: 'walker',
    name: 'Antoine Walker',
    who: 'Former NBA player',
    kind: 'cautionary',
    summary:
      'Walker earned a very large income over his playing career but, as he has described publicly, spent heavily, supported many people, made failed real-estate investments, and gambled. He filed for bankruptcy in 2010 and has since spoken about financial literacy.',
    habit: 'High income without a plan for saving or protecting it.',
    lesson: 'Income is not wealth. What you keep and invest matters more than what you earn.',
    reported: 'Career earnings reported at about $108–110 million; Chapter 7 bankruptcy in 2010.',
    sourceName: 'CNN Money',
    sourceUrl: 'https://money.cnn.com/2015/07/24/investing/antoine-walker-nba-bankruptcy/',
  },
]
