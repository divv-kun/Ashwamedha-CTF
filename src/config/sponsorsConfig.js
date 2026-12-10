/**
 * Sponsorship tiers (proposed, from the official proposal) and confirmed
 * sponsors.
 *
 * To show a CONFIRMED sponsor, add it to its tier's `entries`:
 *   { name: 'Company', logo: '/images/sponsors/company.svg', url: 'https://…' }
 * Only use official logo files supplied by the sponsor. Never add a
 * placeholder or look-alike logo: empty tiers show an open seat instead.
 *
 * `benefits`: list the sponsor benefits exactly as written in the
 * faculty proposal. Left empty, a tier shows "Benefits to be announced".
 */

export const sponsorsConfig = {
  sponsorInquiryEmail: null, // official sponsorship email. Do not guess.
  sponsorInquirySubject: 'Ashwamedha CTF Sponsorship Enquiry',

  tiers: [
    { id: 'diamond', label: 'Diamond', range: '₹1.5L – ₹2L', size: 'xl', benefits: [], entries: [] },
    { id: 'platinum', label: 'Platinum', range: '₹1L', size: 'lg', benefits: [], entries: [] },
    { id: 'gold', label: 'Gold', range: '₹50K – ₹1L', size: 'lg', benefits: [], entries: [] },
    { id: 'silver', label: 'Silver', range: '₹10K – ₹50K', size: 'md', benefits: [], entries: [] },
    {
      id: 'inkind',
      label: 'In-kind',
      range: 'Merchandise, goodies & coupons',
      size: 'md',
      benefits: [],
      entries: [],
    },
  ],
}
