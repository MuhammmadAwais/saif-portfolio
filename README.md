> **Featured in Conversion & Motion Lab on [awais-latif.dev](https://awais-latif.dev)** · [Read Full Architecture Case Study](https://awais-latif.dev/projects/conversion-motion-lab/case-study) · [Visit Live Site (`saiflatif.me`)](https://saiflatif.me)

# Saif Latif — Video Editor & DaVinci Resolve Portfolio (`saif-portfolio`)

High-velocity editorial video portfolio built with **Next.js 16.2**, **React 19**, **TypeScript**, **GSAP 3.15**, **Three.js / React Three Fiber**, and **Vercel Blob Edge Runtime** streaming. Combines brutalist `Agrandir` clip-path choreography, private byte-range cinema playback, a viewport- & bandwidth-gated 3D workstation on `/contact`, and full Schema.org JSON-LD entity SEO.

![Next.js](https://img.shields.io/badge/Next.js-16.2.12-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.4-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3.15-88CE02?style=flat-square&logo=greensock&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js_%2F_R3F-0.185_%2F_9.6-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Vercel Blob](https://img.shields.io/badge/Vercel_Blob-Edge_Runtime-000000?style=flat-square&logo=vercel&logoColor=white)

![Saif Latif — Video Editing Showreel & DaVinci Resolve Portfolio](https://saiflatif.me/images/og-cover.png)

---

## Key Features & Product Surfaces

- **6 Statically Addressable App Router Pages (`28` core source modules · `6,277` LOC):** Code-split 6-section landing page (`Hero`, `About` inline showreel, `Services` spotlight list, `Work` 3D tilt cards, `FAQ` DaVinci Resolve accordion, `Contact`), `4` statically generated `/work/[slug]` cinema case-study routes (resolving `17` legacy/semantic slug aliases + server redirects from `/case-study/[slug]` & `/projects/[slug]`), and `/contact` split inquiry + 3D studio stage.
- **Zero-Repo-Bloat Edge Private Video Proxy (`GET /api/video`):** Streams all compressed MP4 showreel and case-study masters directly from private `@vercel/blob` storage over the Vercel Edge Runtime with `Accept-Ranges: bytes` seeking and 1-year immutable edge caching (`max-age=31536000`).
- **Custom Cinema Player & Smart Showreel Lifecycle:** Replaces native browser controls with a glassmorphic scrubbing HUD, fullscreen toggle, and replay thumbnail overlay (`CaseStudyView.tsx`), while the homepage inline showreel pauses automatically off-screen (`IntersectionObserver` `300px` margin), on hidden tabs (`visibilitychange`), and respects manual user pauses.
- **Viewport- & Network-Gated Three.js Workstation (`/contact`):** Dynamically mounts the optimized `.glb` desk scene only within `250px` of viewport, auto-switches to a **"Fast-Load Lite Mode"** fallback on slow cellular/Data-Saver connections (`navigator.connection`), and explicitly disposes GPU geometries/materials via `WebGLCleaner` on route exit.
- **7 Schema.org JSON-LD Graphs & AI Crawler Readiness:** Ships `Person`, `ProfessionalService`, `WebSite`, `BreadcrumbList`, `FAQPage`, `VideoObject`, and `ContactPage` structured data alongside dynamic `/sitemap.xml` and AI-crawler-aware `/robots.txt`.

---

## System Architecture

```mermaid
flowchart LR
    A["App Router Pages<br/>Next.js 16.2 + React 19"] -->|"SSR + next/dynamic Split"| B["Motion & Interactive UI Layer"]
    A -->|"generateStaticParams + 17 Aliases"| C["Case Study Cinema<br/>/work/[slug]"]
    A -->|"IntersectionObserver + Lite Mode"| D["3D Studio Desk<br/>/contact R3F"]

    B -->|"GSAP 3.15 + Framer + Lottie"| E["Hero / Services / Work / FAQ"]
    B -->|"Visibility + IO Autoplay"| F["Inline 16:9 Showreel<br/>About.tsx"]

    F -->|"GET /api/video?pathname=..."| G["Edge Video Proxy<br/>runtime = edge"]
    C -->|"Range Stream + Custom HUD"| G
    G -->|"Private Blob Read"| H["Vercel Blob Storage<br/>MP4 Masters"]

    D -->|"useGLTF + WebGLCleaner"| I["Optimized GLB Mesh<br/>OrbitControls + Adaptive DPR"]
    D -->|"emailjs.sendForm + Sonner"| J["EmailJS Lead Delivery"]

    A -->|"7 JSON-LD Schemas + AI Robots"| K["SEO & Telemetry<br/>GA + Vercel Analytics"]
```

---

## Hard Engineering Challenges & Solutions

- **Private-Bucket Video Streaming & Autoplay Compliance:** Removed all local MP4 files from Git and built an Edge Runtime streaming proxy (`app/api/video/route.ts`) calling `@vercel/blob`'s `get(pathname, { access: "private" })` with `Accept-Ranges: bytes` and `X-Content-Type-Options: nosniff`. On `/`, `components/About.tsx` enforces `muted`/`defaultMuted` autoplay compliance, tracks intentional pauses (`isManuallyPausedRef`), and suspends decoding off-screen or when tabs go hidden.
- **Progressive Three.js Loading & Deterministic WebGL Cleanup:** Isolated `ContactExperience` behind `next/dynamic(..., { ssr: false })` + `250px` `IntersectionObserver` gating so `/` and `/work/[slug]` ship `0` bytes of Three.js. Added mobile + `navigator.connection` (`slow-2g`/`2g`/`3g`/`saveData`) Lite Mode detection, adaptive DPR (`[1, 1.5]` mobile / `[1, 2]` desktop), and a `WebGLCleaner` unmount traversal calling `.dispose()` on every geometry, material, and renderer context.
- **Extension-Proof React 19 Hydration & Zero-Flash GSAP Choreography:** Added targeted `hasMounted` client boundaries around extension-sensitive media containers (`Hero.tsx`, `Work.tsx`, `FAQ.tsx`) while keeping all SEO headings SSR'd, aligned SSR initial inline clip-path states with GSAP `fromTo` reveals (`power4.out`), and centralized focus-dimming list physics (`x: 20`, inactive siblings `opacity: 0.2`) inside `hooks/useServiceHover.ts`.

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework & SEO** | Next.js `16.2.12`, React `19.2.4`, TypeScript `5` | App Router SSG (`/work/[slug]`), code-split sections, `7` JSON-LD schemas, `/sitemap.xml` |
| **Motion & Micro-UI** | GSAP `3.15` (`ScrollTrigger`), Framer Motion `12.42`, `lottie-react` `2.4` | Per-character clip-path hero, magnetic 3D cards, spotlight services list, Lottie preloader |
| **3D / WebGL** | Three.js `0.185`, React Three Fiber `9.6`, `@react-three/drei` `10.7` | Lazy-loaded, bandwidth-gated `/contact` studio workstation with explicit GPU disposal |
| **Media & Delivery** | `@vercel/blob` `2.6` (Edge Runtime), `@emailjs/browser` `4.4`, `sonner` `2.0` | Private byte-range MP4 video streaming, client brief delivery, and toast feedback |
| **Styling & Analytics** | Tailwind CSS `v4`, self-hosted `Agrandir` + `Inter`, Vercel Analytics | Iridescent mesh-grain editorial palette, custom typography, and production telemetry |

---

## Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (copy template and add your own keys)
cp .env.example .env.local

# 3. Start Next.js development server (http://localhost:3000)
npm run dev

# Optional: lint & production build
npm run lint
npm run build
```

### Required Environment Variable Names

- **Private Video Streaming:** `BLOB_READ_WRITE_TOKEN` (used server-side by `app/api/video/route.ts` to stream private Vercel Blob MP4 assets)
- **Contact Form (EmailJS):** `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`, `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`

---

## Author

Engineered by **Awais Latif (Muhammad Awais Latif)** — Lead Frontend Engineer & AI-Assisted Full-Stack Developer (Client Commission for Muhammad Saif Latif).  
[Portfolio (`awais-latif.dev`)](https://awais-latif.dev) · [Conversion & Motion Lab Case Study](https://awais-latif.dev/projects/conversion-motion-lab/case-study) · [LinkedIn](https://www.linkedin.com/in/awais-latif-05893b381)
