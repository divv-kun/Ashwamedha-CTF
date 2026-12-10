/**
 * The 14 official challenge domains, presented as chambers of the palace.
 * `emblem` picks an icon from components/challenges/ChamberEmblems.jsx.
 * Descriptions explain the domain in general terms only; they do not
 * promise specific challenges.
 */

export const challengeConfig = [
  {
    id: 'pwn',
    title: 'PWN',
    chamber: 'The Iron Gate',
    emblem: 'pwn',
    summary: 'Turn memory-safety bugs into control of a running program.',
    detail:
      'Binary exploitation: stack and heap corruption, format strings and the mitigations that stand in the way. Bend a vulnerable program to your will and take the flag it guards.',
  },
  {
    id: 'reversing',
    title: 'Reverse Engineering',
    chamber: 'The Mechanism Room',
    emblem: 'reversing',
    summary: 'Take compiled programs apart to learn, and outwit, how they work.',
    detail:
      'Disassemble, decompile and debug binaries to recover hidden logic, keys and checks, often with no source code to guide you.',
  },
  {
    id: 'web',
    title: 'Web',
    chamber: 'The Gateway Hall',
    emblem: 'web',
    summary: 'Find the cracks in web applications: injections, auth flaws and logic bugs.',
    detail:
      'Read source, intercept requests and chain small mistakes in web applications into a full compromise.',
  },
  {
    id: 'crypto',
    title: 'Cryptography',
    chamber: 'The Cipher Scriptorium',
    emblem: 'crypto',
    summary: 'Break weak ciphers and abuse broken protocols to recover the plaintext.',
    detail:
      'From classical ciphers to flawed modern implementations. Mathematics, patience and a sharp eye for misuse win here.',
  },
  {
    id: 'osint',
    title: 'OSINT',
    chamber: 'The Watchtower',
    emblem: 'osint',
    summary: 'Follow public traces to answer questions nobody meant to reveal.',
    detail:
      'Open-source intelligence: images, records and digital footprints scattered across the open web, pieced together into answers.',
  },
  {
    id: 'boot2root',
    title: 'Boot2Root',
    chamber: 'The Siege Tower',
    emblem: 'boot2root',
    summary: 'Breach a machine from the outside and climb all the way to root.',
    detail:
      'Enumerate a target, gain an initial foothold and escalate privileges step by step until the whole machine is yours.',
  },
  {
    id: 'iot',
    title: 'IoT',
    chamber: 'The Lamp-Lighters’ Guild',
    emblem: 'iot',
    summary: 'Probe the connected devices that quietly run homes and cities.',
    detail:
      'Firmware, device protocols and the cloud services behind smart devices: find where convenience opened a door.',
  },
  {
    id: 'web3',
    title: 'Web3',
    chamber: 'The Mint',
    emblem: 'web3',
    summary: 'Audit smart contracts and exploit flaws written into the chain.',
    detail:
      'Blockchain and smart-contract security: reentrancy, access-control slips and broken economic logic in decentralised applications.',
  },
  {
    id: 'mobile',
    title: 'Mobile Security',
    chamber: 'The Messenger’s Lodge',
    emblem: 'mobile',
    summary: 'Dissect mobile apps to expose insecure storage, logic and traffic.',
    detail:
      'Unpack and analyse mobile applications, bypass client-side protections and uncover what the app keeps, sends and trusts.',
  },
  {
    id: 'ics',
    title: 'ICS/SCADA',
    chamber: 'The Waterworks',
    emblem: 'ics',
    summary: 'Defend, and attack, the systems that control physical infrastructure.',
    detail:
      'Industrial control systems: PLCs, field protocols and process data behind the machinery of power, water and industry.',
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
    id: 'api',
    title: 'API Security',
    chamber: 'The Treaty Hall',
    emblem: 'api',
    summary: 'Find the gaps in the interfaces that let systems talk to each other.',
    detail:
      'Broken authorisation, exposed endpoints and over-trusting integrations: exploit the contracts between services.',
  },
  {
    id: 'hardware',
    title: 'Hardware Security',
    chamber: 'The Armoury',
    emblem: 'hardware',
    summary: 'Pull secrets out of circuits, chips and the signals between them.',
    detail:
      'Hardware interfaces, signal captures, side channels and embedded firmware: security below the operating system.',
  },
  {
    id: 'malware',
    title: 'Malware Analysis',
    chamber: 'The Serpent Pit',
    emblem: 'malware',
    summary: 'Dissect malicious samples safely and expose their behaviour.',
    detail: 'Static and dynamic analysis of hostile code: unpack it, trace it, defang it.',
  },
]
