/**
 * Competition structure, rounds and rules.
 * Every `null` renders as a visible "To be announced" placeholder.
 */

export const competitionConfig = {
  format: null, // e.g. 'Jeopardy-style CTF'
  teamSize: null, // e.g. '1–4 members'
  mode: null, // e.g. 'Online qualifier, on-site final'

  rounds: [
    {
      id: 'qualifier',
      name: 'Qualifier Round',
      title: 'The Trial of Entry',
      details: [
        { label: 'Format', value: null },
        { label: 'Date & time', value: null },
        { label: 'Duration', value: null },
        { label: 'Participation', value: null },
        { label: 'Teams advancing', value: null },
        { label: 'Mode', value: null },
      ],
    },
    {
      id: 'final',
      name: 'Final Round',
      title: 'The Royal Arena',
      details: [
        { label: 'Format', value: null },
        { label: 'Date & time', value: null },
        { label: 'Duration', value: null },
        { label: 'Location', value: null },
        { label: 'Structure', value: null },
        { label: 'Rules', value: null },
      ],
    },
  ],

  /** Steps shown on the journey timeline. */
  journey: [
    { id: 'register', label: 'Register', note: 'Choose your track and form your team' },
    { id: 'qualifier', label: 'Qualifier', note: 'Prove yourself in the trial of entry' },
    { id: 'results', label: 'Selection', note: 'The strongest teams are summoned' },
    { id: 'final', label: 'Final', note: 'Compete in the royal arena' },
    { id: 'crown', label: 'Coronation', note: 'Victors are honoured by the court' },
  ],

  /**
   * Rules categories. `items: []` shows "To be published by the organizers".
   * Do not add rules that the organizers have not issued.
   */
  rules: [
    { id: 'eligibility', title: 'Eligibility', items: [] },
    { id: 'team', title: 'Team Composition', items: [] },
    { id: 'registration', title: 'Registration', items: [] },
    { id: 'conduct', title: 'Competition Conduct', items: [] },
    { id: 'submissions', title: 'Challenge Submissions', items: [] },
    { id: 'scoring', title: 'Scoring', items: [] },
    { id: 'disqualification', title: 'Disqualification', items: [] },
    { id: 'technical', title: 'Technical Requirements', items: [] },
    { id: 'final', title: 'Final-Round Guidelines', items: [] },
  ],
}
