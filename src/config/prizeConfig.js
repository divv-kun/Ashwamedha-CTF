/**
 * Prize pool. Leave values null until the organizers confirm amounts.
 * Values are display strings, e.g. '₹1,00,000'.
 */

export const prizeConfig = {
  totalPrizePool: null,
  podium: [
    { rank: 1, title: 'First Place', metal: 'gold', amount: null, perks: null },
    { rank: 2, title: 'Second Place', metal: 'silver', amount: null, perks: null },
    { rank: 3, title: 'Third Place', metal: 'bronze', amount: null, perks: null },
  ],
  /** e.g. { title: 'Best Student Team', amount: '₹10,000', note: '' } */
  trackAwards: [],
  specialAwards: [],
}
