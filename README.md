# BarnesVentures — Christopher Barnes (AstroNight) Portfolio & Architecture Firm

The official engineering portfolio, founder ventures showcase, and SRE/DevOps advisory portal (`BarnesVentures.site`) for **Christopher (Chris) Barnes**, known as **AstroNight** in the developer and quantitative systems community.

---

## 🚀 Overview

Christopher Barnes is a DevOps Architect and Site Reliability Engineer with production experience as Application Support Analyst & Pricing Application SME maintaining **99.98% availability** across high-frequency equity derivatives desks processing **$2.5M+/day** at Citi Group (via Revature), alongside **-30% MTTR** and **-60% repeat production incidents**.

Chris harnesses neurodivergent cognition (Dyslexia & Dyscalculia) as a system-thinking superpower—specializing in holistic dependency mapping, fault-tolerant infrastructure, automated CI/CD pipelines, and inclusive engineering environments.

---

## 🌌 Core Sections & Features

1. **Dual-Persona Profile Centerpiece (`#astronight-profile-card`)**:
   - Framed founder portrait (`/assets/aistudio/Chris1_e544347d.png`) paired with instant switching between **Christopher Barnes, SRE** and **AstroNight (Gaming Tag: Hytale, Minecraft, Chess)**.
   - Verified production track record (`99.98%` uptime, `$2.5M+/day` desk flow, `-30%` MTTR, `-60%` repeat incidents) and direct Email, Phone, GitHub, and LinkedIn links.
   - Downward architectural spine & animated blueprint backdrop (`PageBackgroundFlow.tsx`) with a `#btn-back-to-top` quick-return control (`BackToTopButton.tsx`) once visitors scroll past Overview.

2. **Mirror Review 2026 Spotlight & Editorial Hub (`/mirror-review`)**:
   - Landing spotlight (`#mirror-review-section`) and dedicated 5-stage editorial hub (`MirrorReviewPage.tsx`):
     - **01. B2B Deal & Commercial Scope**: Pay-After-Publication terms, 100% advertiser copyright & self-reuse rights, permanent do-follow backlink, and December 17, 2026 publication target.
     - **02. Editorial Drafting & Revision Lifecycle**: 6-phase tracker and QA coach revision log.
     - **03. Editorial Proofs & Fit-to-Height Viewer**: 10 public/draft PDFs separated cleanly into **Front Cover Placement (Final Draft)**, **Sent to Kayla Glass & David Jones · Revision 1 Review**, and **Earlier Drafts & Source Q&A** — featuring a default `Fit Height` (`#page=1&view=FitV`) toggleable & drag-resizable PDF previewer.
     - **04. Text-Only Drafts & Final Output Archive**: Accessible reader, one-click clipboard copy, and `.txt` export across 4 editorial texts.
     - **05. Final Published Magazine Copy (Coming Soon)**: Dec 17, 2026 release slot that flips live automatically upon publication.

3. **Barnes Ventures Three-Branch Showcase (`2025 – Present`)**:
   - Dedicated in-app deep dives (`/<VentureSlug>`) and live launch links organized by branch:
     - **NeuroDiverse Support**: **RapportVerse** (`Rapprt.space`), **Ascend ATS**, and **Mentra Collective**.
     - **Family Ventures**: **MiniBarnMaster** (operating under parent brand **NorthWestSheds**, `NWSheds.com`) and **LifeCreatesArt**.
     - **Legal / Educational**: **ODEN Nexus (`2026 – Present`)** — derivative enhancement built upon the open-source **ODEN (`Observational Diagnostic Entry Network`)** and **`ODEN investigative methodology and computational framework`** conceived and authored by **Kayla Glass (`RedLotus`)**, honoring her `"Present, don't conclude"` human-first philosophy while documenting her ecosystem links (`UnverifiableOnline.com`, `OdenSystem.com`, her separate `ODEN-AI.com` platform, and `github.com/redlotus5832`) and keeping Pro/Enterprise tiers inactive pending mutual agreement.

4. **High-Availability Experience & Revature Portfolio**:
   - Production employment timeline covering **Citi (via Revature)** Equity Derivatives support, **Revature** Associate DevOps Engineer (`EKS` Blue-Green deployments, Prometheus/Grafana monitoring), **New Harmony Cafe**, and **FIRST Robotics** + **Revature Client & Alumni Ambassador** leadership.
   - Linked directly to Chris's public Revature profile (`https://app.revature.com/profile/ChrisBarnes`) and embedded Revature Portfolio & Client Ambassador PDFs.

5. **Competencies Matrix & Cognitive Superpowers**:
   - Structured taxonomy across Reliability & SRE, DevOps & IaC, FinTech & FIX protocol, and Distributed Cloud Architecture.
   - Accessible `+10%` header text-size toggle, keyboard-first WCAG 2.1/2.2 AA compliance, and clear documentation of Chris's PDF & DOCX reading preferences (`#E2F0D9` soft-green background + Georgia serif typography).

6. **Community Hub — Substack & Luma (`#community-section`)**:
   - Two-column Bento showcase uniting live **Substack** engineering dispatches (server-proxied RSS essay cards + official inline subscribe widget) with **Luma** live sessions and office hours (ICS/API calendar cards + native Luma inline RSVP checkout overlay), driven cleanly by `.env` handles with intentional empty states until connected.

7. **Consulting & Advisory Portal (`#consulting-section`)**:
   - Inquiry form with optional **Company / Organization**, free-text **Focus Area / Topic** input, and persistent Google Cloud Firestore storage (`vetted_requests` collection bound to the provisioned named database ID).

---

## 📊 Telemetry, SEO & Meta Architecture

- **Analytics & 2-Tier Consent (`Google Consent Mode v2`)**: Opt-in **Tier 2 Analytics** (`G-N0QKPX8G9P` GA4/Firebase Analytics & `A04avu3zuNVrKvWs` Vemetric) defaults to `denied` until accepted via the accessible privacy banner or footer **Privacy & Cookie Preferences** dialog (`src/utils/consent.ts`, `src/components/ConsentBanner.tsx`, `src/components/PrivacyPreferencesModal.tsx`). Zero ad/retargeting storage is ever enabled.
- **SEO & Social Cards**: Route-aware `document.title`, canonical URLs, `<meta name="description">`, OpenGraph, Twitter Cards, Schema.org JSON-LD (`Person` + `ProfessionalService`), `public/site.webmanifest`, `public/robots.txt`, and `public/sitemap.xml`.

---

## 🛠️ Tech Stack & Scripts

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide React, Motion.
- **Backend**: Express.js (`server.ts`) with Vite dev middleware, `/api/health`, `/api/portfolio/ventures`, and `/api/community/{substack,luma,feed}`.
- **Database & Hosting**: Google Cloud Firestore (`firebase-applet-config.json` + attribute-based `firestore.rules`).
- **Testing & Verification**: Vitest unit invariants (`tests/unit/portfolio.test.ts`, `tests/unit/community.test.ts`), `tsc --noEmit`, and production Vite/esbuild bundle.

```bash
# Install dependencies
npm install

# Start development server on port 3000
npm run dev

# Run automated invariant tests, TypeScript check, and production build
npm test
npm run lint
npm run build
npm start
```
