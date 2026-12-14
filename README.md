# ASHWAMEDHA CTF (`अश्वमेध`) — `optimisedapproch`

> **Status:** Under Development & Review  
> **Live Preview (Progress of Work — Optimised):** https://codesceretctf-dh.vercel.app

Official event website for **Ashwamedha CTF — The Cybersecurity CTF Experience**, a national-level Capture The Flag competition organised by **National Forensic Sciences University (NFSU), Dharwad Campus, Karnataka**.

---

## Why `optimisedapproch` Exists (`optimisedapproch` vs `main`)

`main` runs three real-time **Three.js / WebGL** scenes (`JourneyScene`, `PalaceCourtyard`, `DiyaPathway`). **`optimisedapproch`** replaces heavy runtime 3D rendering with **pre-rendered, watermark-cropped WebP frame sequences and a hardware-decoded video loop**, cutting bundle size, eliminating WebGL/GPU startup stalls, and adding bidirectional scroll control.

| Area | `main` (Three.js / WebGL) | `optimisedapproch` (Frame Sequences + Video) |
|---|---|---|
| **3D / Runtime Dependencies** | `three`, `@react-three/fiber`, `@react-three/drei` | **Removed** (`64` packages removed; zero WebGL dependency) |
| **Bundle Footprint (`vite build`)** | `1,141` modules (~`1.1 MB+` extra 3D/R3F chunks) | **`572` modules** (`195.20 kB` gzip JS total) |
| **Startup & GPU Load** | Synchronous procedural `CanvasTexture` + shader compilation | **Instant paint** with poster + pre-decoded `ImageBitmap`s |
| **Intro Experience** | Auto-timed 3D playback | **Scroll-scrubbed forward & backward** (`96` WebP frames, `360svh` track) |
| **Hero Courtyard** | Live WebGL canvas + per-frame CPU banner normals | **Hardware-decoded `hero-courtyard.mp4` (`2.88 MB`)** seamless 20s ping-pong loop (`0%` JS decode CPU) |
| **Trials (5 Sacred Diyas)** | Scroll-driven WebGL corridor | **Scroll-scrubbed `96` WebP frames** with `60fps` sub-frame cross-blending |
| **Idle Motion** | Continuous WebGL render loop | **Smart to-and-fro idle breathing** when scroll pauses (`prefers-reduced-motion` aware) |
| **Intro Caching** | `sessionStorage` (resets every new tab) | **Persistent `localStorage`** across visits/normal reloads; replays on **force refresh** (`Ctrl+Shift+R`), **Replay**, or `?intro` |
| **Visual Polish** | Procedural 3D geometry | **Photorealistic architectural renders**, watermark-cropped (`89%`), hidden intro scrollbar |

*(Both branches share the same security hardening, CSP headers, step-by-step observability/Web Vitals tracing, CTFd v3.8.9 client readiness, and responsive/accessibility fixes.)*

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
