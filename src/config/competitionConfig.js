/**
 * Competition structure, milestones and rules.
 * Every `null` renders as a visible "To be announced" placeholder.
 * Facts come from eventConfig so they are written in one place only.
 */
import { eventConfig } from './eventConfig'

const e = eventConfig

export const competitionConfig = {
  format: null, // e.g. 'Jeopardy-style'. Not yet confirmed.
  teamSize: e.teamSize,
  mode: 'Online qualifier, onsite grand finals',

  /** The two official stages. */
  rounds: [
    {
      id: 'qualifier',
      stage: 'Stage I',
      name: 'Online Qualifier',
      title: 'The Trial of Entry',
      dateKey: 'qualifierRound',
      summary: 'Every registered team competes online. The strongest 25 are summoned to the palace.',
      details: [
        { label: 'Date', dateKey: 'qualifierRound' },
        { label: 'Mode', value: 'Online' },
        { label: 'Open to', value: 'All registered teams' },
        { label: 'Teams advancing', value: `Top ${e.finalists}` },
        { label: 'Timings', value: null },
        { label: 'Format', value: null },
      ],
    },
    {
      id: 'final',
      stage: 'Stage II',
      name: 'Onsite Grand Finals',
      title: 'The Royal Arena',
      dateKey: 'finalRound',
      summary: `The top ${e.finalists} teams meet in person at ${e.venue} to contest the crown.`,
      details: [
        { label: 'Date', dateKey: 'finalRound' },
        { label: 'Mode', value: 'Onsite' },
        { label: 'Venue', value: e.venue },
        { label: 'Finalists', value: `Top ${e.finalists} teams` },
        { label: 'Timings', value: null },
        { label: 'Format', value: null },
      ],
    },
  ],

  /**
   * Milestones on the Royal Proclamation, in order. `key` points into
   * eventConfig.dates; null dates render "To be announced".
   * The countdown targets whichever dated milestone comes next.
   */
  milestones: [
    { key: 'registrationOpens', label: 'Registration opens' },
    { key: 'registrationDeadline', label: 'Registration closes' },
    { key: 'qualifierRound', label: 'Online Qualifier', major: true },
    { key: 'finalistsAnnounced', label: 'Finalists announced' },
    { key: 'finalRound', label: 'Onsite Grand Finals', major: true, place: e.venue },
  ],

  /**
   * Rules. `items: []` shows "To be announced".
   * Only rules confirmed in the official proposal are listed.
   */
  rules: [
    {
      id: 'eligibility',
      title: 'Eligibility',
      items: [`${e.eligibility}.`],
    },
    {
      id: 'team',
      title: 'Team Composition',
      items: [`Teams of ${e.teamSizeMin} to ${e.teamSizeMax} members.`],
    },
    {
      id: 'registration',
      title: 'Registration',
      items: [`Registration fee: ${e.registrationFee} ${e.registrationFeeUnit}.`],
    },
    {
      id: 'fairplay',
      title: 'Fair Play',
      items: ['Flag sharing is strictly prohibited.'],
    },
    {
      id: 'writeups',
      title: 'Writeups',
      items: [
        'Every team must submit a writeup.',
        'The best writeup receives a separate prize.',
      ],
    },
    {
      id: 'qualification',
      title: 'Qualification',
      items: [`The top ${e.finalists} teams from the Online Qualifier advance to the Onsite Grand Finals at ${e.venue}.`],
    },
    {
      id: 'awards',
      title: 'Awards',
      items: [
        'Individual awards recognise the most challenges solved by an individual.',
        'Individual awards recognise the most first bloods by an individual.',
      ],
    },
    { id: 'scoring', title: 'Scoring', items: [] },
    { id: 'conduct', title: 'Competition Conduct', items: [] },
    { id: 'disqualification', title: 'Disqualification', items: [] },
    { id: 'technical', title: 'Technical Requirements', items: [] },
    { id: 'final', title: 'Grand Finals Guidelines', items: [] },
  ],
}
