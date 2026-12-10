/**
 * ─────────────────────────────────────────────────────────────
 *  ASHWAMEDHA — EVENT CONFIGURATION
 * ─────────────────────────────────────────────────────────────
 *  Single source of truth for event identity, dates, fee and links.
 *  Source: official NFSU Dharwad faculty proposal.
 *
 *  RULE: never invent details. Anything the organizers have not
 *  confirmed stays `null`, and the UI shows a clearly marked
 *  "To be announced" placeholder in its place.
 *
 *  Dates: ISO 8601 strings with a timezone offset. Only the day is
 *  confirmed so far, so each date points at 00:00 IST and
 *  `timesConfirmed` stays false (the UI then shows the day only and
 *  says the start time is to be announced). Once the start times are
 *  confirmed, set the real time, e.g. '2027-02-14T10:00:00+05:30',
 *  and flip `timesConfirmed` to true.
 * ─────────────────────────────────────────────────────────────
 */

export const eventConfig = {
  eventName: 'ASHWAMEDHA',
  eventFullName: 'Ashwamedha CTF',
  eventNameDevanagari: 'अश्वमेध',
  eventSubtitle: 'The Cybersecurity CTF Experience',
  eventTagline: 'A national-level Capture The Flag competition',
  edition: null, // e.g. '2027 Edition'

  hostInstitution: 'National Forensic Sciences University',
  hostShortName: 'NFSU',
  hostCampus: 'Dharwad',
  /** How the organiser is named in running text. */
  organiser: 'NFSU Dharwad',
  hostLogo: null, // e.g. '/images/nfsu-logo.svg' (official asset only)

  /** Why the competition exists, from the proposal. */
  purpose: [
    'National visibility for emerging cybersecurity talent',
    'Hands-on, real-world cybersecurity experience',
    'Placement opportunities for standout competitors',
  ],

  /** Confirmed participation terms. */
  teamSize: '1\u2060–\u20603 members', // word joiners keep "1–3" on one line
  teamSizeMin: 1,
  teamSizeMax: 3,
  eligibility: 'Open to everyone',
  finalists: 25, // top teams from the qualifier advance to the finals
  registrationFee: '₹300 + GST',
  registrationFeeUnit: 'per team',
  prizePool: '₹2,00,000',
  prizePoolShort: '₹2 Lakh',

  /** Projections from the proposal. Always shown as EXPECTED, never as registrations. */
  expectedParticipation: {
    teams: '300–500',
    participants: '~1,000',
  },

  /** 'upcoming' | 'open' | 'closed' */
  registrationStatus: 'upcoming',

  dates: {
    registrationOpens: null,
    registrationDeadline: null,
    qualifierRound: '2027-02-14T00:00:00+05:30',
    finalistsAnnounced: null,
    finalRound: '2027-03-14T00:00:00+05:30',
  },
  /** false: only the day is confirmed; start times are to be announced. */
  timesConfirmed: false,

  /** Shown when no upcoming date is left to count down to. */
  dateAnnouncement: 'The quest has concluded. The court thanks every challenger who answered the call.',

  venue: 'NFSU Dharwad',
  mapEmbedUrl: null, // Google Maps embed URL of the official venue, once confirmed

  /**
   * Official registration link. Keep null until the organizers publish it:
   * the site then shows "Registration Opening Soon".
   */
  registrationLinks: {
    general: null,
  },

  /** Intended listing platforms. Add each URL only once the listing is live. */
  listingPlatforms: [
    { id: 'unstop', name: 'Unstop', url: null },
    { id: 'hack2skill', name: 'HackToSkills', url: null },
    { id: 'luma', name: 'Luma', url: null },
  ],

  officialEmail: null, // official event email. Do not guess.

  socialLinks: [
    // { platform: 'instagram', label: 'Instagram', url: 'https://…' },
    // { platform: 'linkedin',  label: 'LinkedIn',  url: 'https://…' },
  ],

  rulebookPdf: null, // e.g. '/docs/ashwamedha-rulebook.pdf' (place file in /public/docs)
}

/** "National Forensic Sciences University, Dharwad" */
export const hostLine = () =>
  `${eventConfig.hostInstitution}${eventConfig.hostCampus ? `, ${eventConfig.hostCampus}` : ''}`

/** Placeholder text used everywhere a value is not yet confirmed. */
export const TBA = 'To be announced'
