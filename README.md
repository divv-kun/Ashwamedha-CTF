# Ashwamedha CTF Website

Official event website for **Ashwamedha CTF** — a national-level Capture The Flag cybersecurity competition organised by **NFSU Dharwad**.

**Live Preview (Progress of Work — Optimised):** https://codesceretctf-dh.vercel.app

## Key Highlights (`optimisedapproch`)

- **Scroll-Scrubbed Cinematics:** Watermark-cropped WebP frame sequences (`FrameSequenceCanvas` with pre-decoded frames and 60fps sub-frame blending) for the Intro (`96` frames) and Trials (`96` frames), plus a seamless hardware-decoded MP4 loop (`hero-courtyard.mp4`) for the Hero courtyard.
- **Smart Intro Caching:** Plays on first visit, caches completion in `localStorage`, and replays on force refresh (`Ctrl+Shift+R` / `Cmd+Shift+R`) or `?intro`.
- **Observability & Tracing:** Built-in step tracing (`src/utils/telemetry.js`), Core Web Vitals (`LCP`, `CLS`, `INP`, `FCP`), and global error reporting.
- **Security & Accessibility:** CSP & security headers (`vercel.json`, `public/_headers`), URL scheme allowlisting, focus-trapped navigation modal, and `prefers-reduced-motion` support.

## Local Development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

### Useful URL Flags

- `?intro` — force replay the cinematic intro
- `?nointro` — skip straight to the main site
- `?trace=1` — print live step-by-step traces in DevTools Console
