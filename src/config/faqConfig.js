/**
 * FAQs. `answer: null` renders "To be confirmed by the organizers."
 * Answers use only general CTF knowledge and confirmed event facts.
 */
import { eventConfig as e } from './eventConfig'
import { challengeConfig } from './challengeConfig'

export const faqConfig = [
  {
    q: 'What is Ashwamedha CTF?',
    answer: `Ashwamedha CTF is a national-level Capture The Flag cybersecurity competition organised by ${e.organiser}. It runs as an online qualifier followed by onsite grand finals, with a total prize pool of ${e.prizePool}.`,
  },
  {
    q: 'What is a Capture The Flag competition?',
    answer:
      'A CTF is a security competition in which participants solve challenges such as breaking ciphers, analysing evidence, exploiting vulnerable applications or reversing programs. Each solved challenge reveals a secret string, the "flag", which is submitted for points.',
  },
  { q: 'Who can participate?', answer: `${e.eligibility}.` },
  { q: 'What is the team size?', answer: `Teams of ${e.teamSizeMin} to ${e.teamSizeMax} members.` },
  {
    q: 'Can I participate individually?',
    answer: `Yes. Teams may have as few as ${e.teamSizeMin} member, so you can compete on your own.`,
  },
  { q: 'Is there a registration fee?', answer: `Yes: ${e.registrationFee} ${e.registrationFeeUnit}.` },
  {
    q: 'Is the competition online or offline?',
    answer: `Both. The qualifier is held online; the top ${e.finalists} teams then compete in the onsite grand finals at ${e.venue}.`,
  },
  {
    q: 'Which domains will the challenges cover?',
    answer: `${challengeConfig.length} domains: ${challengeConfig.map((c) => c.title).join(', ')}.`,
  },
  {
    q: 'Do we need to submit a writeup?',
    answer: 'Yes. Every team must submit a writeup, and the best writeup receives a separate prize.',
  },
  { q: 'Can beginners participate?', answer: null },
  { q: 'How are winners determined?', answer: null },
  { q: 'Are there participation certificates?', answer: null },
  {
    q: 'How can I contact the organizers?',
    answer: 'See "The Royal Council" section below for the official contact details as they are published.',
  },
]
