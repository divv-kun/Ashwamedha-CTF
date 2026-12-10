/**
 * Prize pool, as confirmed in the official proposal.
 * `value` is in rupees and is used to check that the parts add up to
 * the total; `amount` is the display string.
 */
import { eventConfig } from './eventConfig'

export const prizeConfig = {
  totalPrizePool: eventConfig.prizePool,
  totalValue: 200000,

  /** Team podium. */
  podium: [
    { rank: 1, title: 'First Place', metal: 'gold', amount: '₹90,000', value: 90000, perks: null },
    { rank: 2, title: 'Second Place', metal: 'silver', amount: '₹60,000', value: 60000, perks: null },
    { rank: 3, title: 'Third Place', metal: 'bronze', amount: '₹30,000', value: 30000, perks: null },
  ],

  /** Honours awarded outside the podium. `kind` picks the emblem. */
  specialAwards: [
    {
      id: 'writeup',
      title: 'Best Writeup',
      awardedTo: 'Team award',
      kind: 'quill',
      amount: '₹10,000',
      value: 10000,
      note: 'For the clearest, most insightful account of how the flags were won.',
    },
    {
      id: 'most-solved',
      title: 'Most Challenges Solved',
      awardedTo: 'Individual award',
      kind: 'scroll',
      amount: '₹5,000',
      value: 5000,
      note: 'For the individual who solves the most challenges.',
    },
    {
      id: 'first-bloods',
      title: 'Most First Bloods',
      awardedTo: 'Individual award',
      kind: 'blade',
      amount: '₹5,000',
      value: 5000,
      note: 'For the individual who is first to solve the most challenges.',
    },
  ],
}

if (import.meta.env.DEV) {
  const sum = [...prizeConfig.podium, ...prizeConfig.specialAwards].reduce((s, p) => s + (p.value || 0), 0)
  if (sum !== prizeConfig.totalValue) console.warn(`[prizeConfig] prizes add up to ₹${sum}, not ₹${prizeConfig.totalValue}`)
}
