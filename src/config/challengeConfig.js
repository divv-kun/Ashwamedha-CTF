/**
 * Challenge categories, presented as chambers of the palace.
 * These are the initial placeholders from the brief: edit freely.
 * `emblem` picks an icon from components/challenges/ChamberEmblems.jsx
 */

export const challengeConfig = [
  {
    id: 'web',
    title: 'Web Exploitation',
    chamber: 'The Gateway Hall',
    emblem: 'web',
    summary: 'Find the cracks in web applications: injections, auth flaws and logic bugs.',
    detail:
      'Challenges built around real-world web vulnerabilities. Expect to read source, intercept requests and chain small mistakes into a full compromise.',
  },
  {
    id: 'crypto',
    title: 'Cryptography',
    chamber: 'The Cipher Scriptorium',
    emblem: 'crypto',
    summary: 'Break weak ciphers, abuse broken protocols and recover hidden plaintext.',
    detail:
      'From classical substitution to flawed modern implementations. Mathematics, patience and a sharp eye for misuse win here.',
  },
  {
    id: 'forensics',
    title: 'Digital Forensics',
    chamber: 'The Evidence Vault',
    emblem: 'forensics',
    summary: 'Reconstruct events from disk images, memory dumps and packet captures.',
    detail:
      'Investigate artefacts the way a forensic examiner would: carve files, trace timelines and prove what happened.',
  },
  {
    id: 'network',
    title: 'Network Security',
    chamber: 'The Courier Network',
    emblem: 'network',
    summary: 'Read the traffic, map the network and find what does not belong.',
    detail: 'Protocol analysis, traffic inspection and network misconfigurations.',
  },
  {
    id: 'reversing',
    title: 'Reverse Engineering',
    chamber: 'The Mechanism Room',
    emblem: 'reversing',
    summary: 'Take binaries apart to understand, and outwit, how they work.',
    detail: 'Disassemble, decompile and debug compiled programs to recover their secrets.',
  },
  {
    id: 'pwn',
    title: 'Binary Exploitation',
    chamber: 'The Iron Gate',
    emblem: 'pwn',
    summary: 'Turn memory-safety bugs into control of a running program.',
    detail: 'Overflows, format strings and heap corruption. Bend the program to your will.',
  },
  {
    id: 'osint',
    title: 'OSINT',
    chamber: 'The Watchtower',
    emblem: 'osint',
    summary: 'Follow public traces to answer questions nobody meant to reveal.',
    detail: 'Open-source intelligence: images, records and footprints scattered across the web.',
  },
  {
    id: 'stego',
    title: 'Steganography',
    chamber: 'The Hall of Mirrors',
    emblem: 'stego',
    summary: 'Uncover messages concealed inside images, audio and files.',
    detail: 'Hidden in plain sight: bit planes, metadata and carefully disguised payloads.',
  },
  {
    id: 'malware',
    title: 'Malware Analysis',
    chamber: 'The Serpent Pit',
    emblem: 'malware',
    summary: 'Dissect malicious samples safely and expose their behaviour.',
    detail: 'Static and dynamic analysis of hostile code: unpack it, trace it, defang it.',
  },
  {
    id: 'misc',
    title: 'Miscellaneous',
    chamber: 'The Chamber of Riddles',
    emblem: 'misc',
    summary: 'Puzzles that defy a single category. Expect the unexpected.',
    detail: 'Lateral thinking, scripting and everything in between.',
  },
]
