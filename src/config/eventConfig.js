/**
 * ─────────────────────────────────────────────────────────────
 *  ASHWAMEDHA — EVENT CONFIGURATION
 * ─────────────────────────────────────────────────────────────
 *  Single source of truth for event identity, dates and links.
 *
 *  RULE: never invent details. Anything the organizers have not
 *  confirmed stays `null`, and the UI shows a clearly marked
 *  "To be announced" placeholder in its place.
 *
 *  Dates: ISO 8601 strings with a timezone offset, e.g.
 *         '2027-02-14T10:00:00+05:30'
 * ─────────────────────────────────────────────────────────────
 */

export const eventConfig = {
  eventName: 'ASHWAMEDHA',
  eventNameDevanagari: 'अश्वमेध',
  eventSubtitle: 'The Cybersecurity CTF Experience',
  eventTagline: 'Cyber Forensics · Capture The Flag',
  edition: null, // e.g. '2027 Edition'

  hostInstitution: 'National Forensic Sciences University',
  hostShortName: 'NFSU',
  // TODO(organizers): confirm hosting campus (Gandhinagar / Vadodara)
  hostCampus: null,
  hostLogo: null, // e.g. '/images/nfsu-logo.svg' (official asset only)

  /** 'upcoming' | 'open' | 'closed' */
  registrationStatus: 'upcoming',

  dates: {
    registrationOpens: null,
    registrationDeadline: null,
    qualifierRound: null,
    finalRound: null,
    eventConclusion: null,
  },

  /** Shown when no countdown date is configured yet. */
  dateAnnouncement: 'The dates of the quest shall be proclaimed soon.',

  venue: null, // e.g. 'NFSU Gandhinagar Campus, Gujarat'
  mapEmbedUrl: null, // Google Maps embed URL, once the venue is confirmed

  /** Official registration portal(s). Per-track links live in competitionConfig. */
  registrationLinks: {
    general: null,
  },

  officialEmail: null, // e.g. 'ctf@nfsu.ac.in'. Do not guess.

  socialLinks: [
    // { platform: 'instagram', label: 'Instagram', url: 'https://…' },
    // { platform: 'linkedin',  label: 'LinkedIn',  url: 'https://…' },
    // { platform: 'x',         label: 'X',         url: 'https://…' },
    // { platform: 'discord',   label: 'Discord',   url: 'https://…' },
  ],

  rulebookPdf: null, // e.g. '/docs/ashwamedha-rulebook.pdf' (place file in /public/docs)
}

/** Placeholder text used everywhere a value is not yet confirmed. */
export const TBA = 'To be announced'
