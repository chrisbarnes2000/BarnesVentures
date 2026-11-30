# BarnesVentures — Architecture & Engineering Documentation

This directory contains the architecture specifications, component structures, safety-critical guidelines, and design documentation for **BarnesVentures** (`BarnesVentures.site`), the official engineering portfolio and consulting portal for **Christopher (Chris) Barnes** (known as **AstroNight**).

---

## 🏛️ Architecture Overview

The application is architected as a high-availability, modular single-page portfolio with server-side API routing and Cloud Firestore data persistence.

### Core Modules
1. **Profile & Persona Engine (`src/components/ProfileHeroCard.tsx`, `src/components/PageBackgroundFlow.tsx`, `src/components/BackToTopButton.tsx`)**:
   - Features the primary `#astronight-profile-card` with Chris's framed portrait (`/assets/aistudio/Chris1_e544347d.png`) and instant switching between **Christopher Barnes, SRE** and **AstroNight** gaming identity (`Hytale`, `Minecraft`, `Chess`).
   - Highlights verified metrics (`$2.5M+/day` desk coverage, `99.98%` availability, `-30%` MTTR, `-60%` repeat incidents) and pairs with a downward architectural backdrop flow and `#btn-back-to-top` button past Overview.
2. **Barnes Ventures Showcase & Dedicated Pages (`src/components/VenturesSection.tsx`, `src/components/VentureDetailPage.tsx`, `src/components/VentureLineagePanel.tsx`)**:
   - Organizes **RapportVerse**, **Ascend ATS**, **Mentra Collective**, **MiniBarnMaster** (`NorthWestSheds` / `NWSheds.com`), **LifeCreatesArt**, and **ODEN Nexus (`2026–Present`)** across three branches (**NeuroDiverse Support**, **Family Ventures**, **Legal / Educational**) with dedicated routes and live external deployment links.
   - Enforces formal **Kayla Glass (`RedLotus`)** ODEN attribution, `"Present, don't conclude"` recognition, and separated **Original ODEN Foundation vs. Independent ODEN Nexus Enhancements** comparison on `/OdenNexus`.
3. **MirrorReview Editorial Spotlight & 5-Stage Hub (`src/components/MirrorReviewLandingSection.tsx`, `src/components/MirrorReviewPage.tsx`, `MirrorReviewDocSelector.tsx`, `MirrorReviewPdfViewer.tsx`, `MirrorReviewTextArchive.tsx`, `MirrorReviewPublishedSection.tsx`)**:
   - Covers B2B commercial scope, 6-phase drafting lifecycle, separated Final Cover / Revision 1 / Archive PDF proofs (10 safe PDFs) inside a Fit-to-Height (`FitV`) drag-resizable previewer, text-only `.txt` archive, and **Final Published Magazine Copy (Coming Soon)** targeting Dec 17, 2026.
4. **SRE & Production Timeline (`src/components/ExperienceTimeline.tsx`)**:
   - Interactive history of Citi Equity Derivatives support, Revature DevOps leadership (linked to `https://app.revature.com/profile/ChrisBarnes` and 4 Revature PDFs), New Harmony Cafe, and FIRST Robotics + Revature Client Ambassador mentorship.
5. **Competencies Matrix (`src/components/CompetenciesMatrix.tsx`)**:
   - Interactive categorization across Reliability & SRE, DevOps & IaC, FinTech & FIX protocol, and Distributed Cloud Architecture.
6. **Neurodiversity & Accessibility Suite (`src/components/NeurodiversitySection.tsx`)**:
   - Documentation of Chris's system-level cognitive strengths (Dyslexia/Dyscalculia holistic pattern recognition), equitable hiring standards, `+10%` header text scaling, and PDF/DOCX reading preferences (`#E2F0D9` soft-green + Georgia serif).
7. **Consulting Portal, Telemetry & SEO (`src/components/ConsultingSection.tsx`, `src/utils/firebase.ts`, `src/utils/analytics.ts`, `src/utils/seo.ts`)**:
   - Inquiry form with optional Company & free-text Topic writing to Cloud Firestore (`vetted_requests` via named `firestoreDatabaseId`), paired with route-aware SEO meta tags, GA4/Firebase (`G-N0QKPX8G9P`), and Vemetric (`A04avu3zuNVrKvWs`) telemetry.

---

## 📚 Documentation Suite & Index Directory

All architectural governance and tracking documents are organized under `/Docs/`:

| Document | Purpose | Cadence |
| :--- | :--- | :--- |
| **`/Docs/README.md`** | High-level system architecture and component catalog | As architecture updates |
| **`/Docs/CHANGELOG_DEV.md`** | Granular, high-frequency developer engineering log | **Every work turn** |
| **`/Docs/CHANGELOG.md`** | User-facing public release notes & milestone history | Major milestone releases |
| **`/Docs/STRUCTURE.md`** | Comprehensive project file tree & directory mappings | On file creation / removal |
| **`/Docs/INDEX_ROADMAP.md`** | System milestone roadmap, complexity triggers, & tech debt backlog | At roadmap triggers |
| **`/Docs/INDEX_AUDIT.md`** | Safety-critical scorecards, NASA JPL Power of 10 audit, & WCAG AA status | Post-refactor / periodic |
| **`/Docs/INDEX_MARKETING.md`** | Social broadcast copy, LinkedIn playbooks, and community feedback guides | Release cuts & campaigns |

---

## 🚀 Safety-Critical Engineering: NASA JPL "Power of 10"

All codebase additions and refactoring maintain 100% compliance with the **NASA JPL Power of 10** safety rules:
1. **Simple Control Flow**: Linear async/await execution without recursion or circular loops.
2. **Fixed Loop Bounds**: Statically provable bounds on all iterations.
3. **Deterministic Memory**: Clean lifecycle destruction for observers and listeners.
4. **Compact Function Length**: Functions restricted to <60 lines of logic.
5. **High Assertion Density**: Rigorous input validation pre-conditions.
6. **Minimal Data Scope**: Scoped React state with minimal exposure.
7. **Strict Parameter Validation**: Validated return values and error handling.
8. **No Magic Values**: Strongly typed domain interfaces in `src/types.ts`.
9. **Restricted Indirection**: Max call depth <= 2 levels.
10. **Zero-Warning Compilation**: Verified `tsc --noEmit` and clean production build.

---

## ♿ WCAG 2.1 / 2.2 AA Accessibility Compliance

The application enforces strict accessibility invariants:
- **Contrast**: >4.5:1 ratio across standard text on high-contrast dark-slate Bento surfaces with optional `+10%` text scaling.
- **Keyboard Access**: 100% navigable with focus-visible indicators.
- **Form Associations**: Explicit labels and contextual validation states.
- **Robustness**: Semantic HTML elements and live region announcements.
