/**
 * Sponsors and partners. Add an entry to a tier's `entries` to show it:
 *   { name: 'Company', logo: '/images/sponsors/company.svg', url: 'https://…' }
 * Empty tiers are hidden; if every tier is empty, open seats are shown.
 */

export const sponsorsConfig = {
  sponsorInquiryEmail: null, // official sponsorship email. Do not guess.
  sponsorInquirySubject: 'Ashwamedha Sponsorship Inquiry',
  tiers: [
    { id: 'title', label: 'Title Sponsors', size: 'xl', entries: [] },
    { id: 'gold', label: 'Gold Sponsors', size: 'lg', entries: [] },
    { id: 'silver', label: 'Silver Sponsors', size: 'md', entries: [] },
    { id: 'knowledge', label: 'Knowledge Partners', size: 'md', entries: [] },
    { id: 'technology', label: 'Technology Partners', size: 'md', entries: [] },
    { id: 'institutional', label: 'Institutional Partners', size: 'md', entries: [] },
    { id: 'community', label: 'Community Partners', size: 'sm', entries: [] },
  ],
}
