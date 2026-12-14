# ASHWAMEDHA CTF (`अश्वमेध`)

> **Status:** Under Development & Review  
> **Live Preview (Progress of Work — Optimised):** https://codesceretctf-dh.vercel.app

Official event website for **Ashwamedha CTF — The Cybersecurity CTF Experience**, a national-level Capture The Flag competition organised by **National Forensic Sciences University (NFSU), Dharwad Campus, Karnataka**.

---

## Event Overview

| Detail | Value |
|---|---|
| **Organiser** | National Forensic Sciences University (NFSU), Dharwad |
| **Eligibility** | Open to everyone |
| **Team Size** | 1–3 members |
| **Registration Fee** | ₹300 + GST per team |
| **Total Prize Pool** | ₹2,00,000 (₹2 Lakh) |
| **Expected Scale** | 300–500 teams (~1,000 participants) |
| **Registration Status** | Opening soon (planned listings: Unstop, HackToSkills, Luma) |

### Competition Stages & Dates

1. **Stage I — Online Qualifier (*The Trial of Entry*):** **14 February 2027** (Online; open to all registered teams; top **25 teams** advance).
2. **Stage II — Onsite Grand Finals (*The Royal Arena*):** **14 March 2027** (Onsite at **NFSU Dharwad**; top 25 teams contest the crown).
*(Start times and format details are currently To Be Announced.)*

---

## Prize Breakdown (`₹2,00,000`)

| Award | Category | Prize |
|---|---|---|
| **First Place** | Team Podium | ₹90,000 |
| **Second Place** | Team Podium | ₹60,000 |
| **Third Place** | Team Podium | ₹30,000 |
| **Best Writeup** | Team Award | ₹10,000 |
| **Most Challenges Solved** | Individual Award | ₹5,000 |
| **Most First Bloods** | Individual Award | ₹5,000 |

---

## 14 Challenge Domains

1. **PWN** (*The Iron Gate*) — Binary exploitation & memory safety
2. **Reverse Engineering** (*The Mechanism Room*) — Disassembly, decompilation & binary analysis
3. **Web** (*The Gateway Hall*) — Injections, auth flaws & web logic bugs
4. **Cryptography** (*The Cipher Scriptorium*) — Classical & modern cipher/protocol breaks
5. **OSINT** (*The Watchtower*) — Open-source intelligence & public traces
6. **Boot2Root** (*The Siege Tower*) — Enumeration, foothold & privilege escalation
7. **IoT** (*The Lamp-Lighters' Guild*) — Smart device firmware & protocols
8. **Web3** (*The Mint*) — Blockchain & smart-contract auditing
9. **Mobile Security** (*The Messenger's Lodge*) — Mobile app unpacking & traffic/storage analysis
10. **ICS/SCADA** (*The Waterworks*) — Industrial control systems & field protocols
11. **Digital Forensics** (*The Evidence Vault*) — Disk images, memory dumps & packet captures
12. **API Security** (*The Treaty Hall*) — Broken authorisation & service contracts
13. **Hardware Security** (*The Armoury*) — Circuits, signals, side channels & embedded firmware
14. **Malware Analysis** (*The Serpent Pit*) — Static & dynamic hostile code analysis

### Key Rules (Confirmed)

- Flag sharing is strictly prohibited.
- Every team must submit a writeup (separate ₹10,000 prize for Best Writeup).
- Top 25 teams from the Online Qualifier qualify for the Onsite Grand Finals at NFSU Dharwad.

---

## Technical Architecture (`optimisedapproch`)

- **Stack:** React 19, Vite 8, Tailwind CSS v4, Framer Motion, Anime.js
- **Scroll-Scrubbed Cinematics:** Watermark-cropped WebP frame sequences (`src/components/shared/FrameSequenceCanvas.jsx`) with pre-decoded frames and 60fps sub-frame blending for the Intro (`96` frames) and Trials (`96` frames), plus a seamless hardware-decoded MP4 loop (`public/hero-courtyard.mp4`) for the Hero courtyard.
- **Smart Intro Caching:** Plays on first visit, caches completion in `localStorage`, and replays on force refresh (`Ctrl+Shift+R` / `Cmd+Shift+R`), **Replay the journey**, or `?intro`.
- **Observability & CTFd Readiness:** Step-by-step tracing + Core Web Vitals + global error hooks (`src/utils/telemetry.js`), plus CTFd v3.8.9 API client & offline fallback (`src/config/ctfdConfig.js`, `src/utils/ctfdClient.js`).
- **Security & Accessibility:** CSP & security headers (`vercel.json`, `public/_headers`), URL scheme allowlisting, focus-trapped navigation modal, and `prefers-reduced-motion` support.

---

## Local Development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

### URL Query Flags

- `?intro` — force replay the cinematic intro
- `?nointro` — skip straight to the main site
- `?trace=1` — log live step-by-step traces in DevTools Console
