# BarnesVentures Engineering Roadmap (`INDEX_ROADMAP.md`)

*System Milestones, Planned Architecture Enhancements, and Complexity Triggers*

---

## 🚦 Roadmap Triggers & Complexity Policy

In accordance with `AGENTS.md` and safety-critical engineering policies:
- **Direct Refactor Trigger**: When any file exceeds **500 lines** or a feature change involves **>10 files**, do not apply direct ad-hoc edits. Pause and specify a formal phased proposal in this document first.
- **Methodology Gaps**: Unclear or conflicting logic triggers an immediate audit in `/Docs/INDEX_AUDIT.md`.
- **Mandatory Post-Refactor Protocol**: Following each milestone implementation, execute automated tests, re-evaluate scorecards in `/Docs/INDEX_AUDIT.md`, and verify zero-warning compilation.

---

## 📍 Milestones & System Pillars

### Milestone 1: Core Portfolio & SRE Advisory Architecture (Completed - v2.0.0)
- [x] **Dual-Persona Profile Engine**: Interactive centerpiece `#astronight-profile-card` toggling between AstroNight SME and Christopher Barnes SRE.
- [x] **Verified Metrics Showcase**: 99.98% System Availability at Citi Group supporting $2.5M+/day in equity derivatives flow, -30% MTTR, -60% repeat incidents.
- [x] **Founder Ventures Showcase**: Interactive architecture cards for RapportVerse, Ascend ATS, Mentra Collective, and New Harmony Cafe.
- [x] **SRE & Production Timeline**: Chronological track of Citi Group Equity Derivatives support, Revature DevOps leadership, academic achievements, and FIRST Robotics mentorship.
- [x] **Competencies Matrix**: SRE, DevOps & IaC, FinTech & FIX protocol, and Distributed Cloud Architecture.
- [x] **Cognitive Diversity & Dyslexia Mode**: Live toggle for `chris-reading-mode` (Georgia font + `#E2F0D9` soft green eye-strain reduction overlay).
- [x] **Consulting Intake Portal**: Direct client inquiry form persisting into Cloud Firestore `vetted_requests` collection with attribute-based security verification.
- [x] **Ask SRE AI Advisor**: Server-side Gemini 2.5 Flash proxy (`/api/gemini/consult`) with fallback intelligence.
- [x] **Documentation & Governance Suite**: Complete overhaul of `AGENTS.md`, `README.md`, `CHANGELOG_DEV.md`, `CHANGELOG.md`, `STRUCTURE.md`, `INDEX_AUDIT.md`, and `INDEX_MARKETING.md`.

---

### Milestone 2: Barnes Ventures & MirrorReview Editorial Hub (Completed - v2.1.0)
- [x] **MirrorReview 2026 Landing Section & Editorial Hub (`/mirror-review`)**: Dedicated cover story spotlight on `/`, public editorial PDF previewer, Barnes Ventures Common Thread, and three Executive Thought Leadership essays.
- [x] **Three-Branch Barnes Ventures Taxonomy**: Grouped all 6 ventures under NeuroDiverse Support, Family Ventures, and Legal / Educational with explicit pre-revenue / open-beta / open-source community posture.
- [x] **Dedicated In-App Venture Routes & External Links**: Added `/RapportVerse`, `/Ascend-ATS`, `/Mentra-Collective`, `/MiniBarnMaster`, `/LifeCreatesArt`, and `/OdenNexus` paired with live deployment URLs (`Rapprt.space`, `*.ai.studio`, and `OdenSystem.com` attribution).
- [x] **Expanded Vitest Invariant Suite**: Verified routing normalization, MirrorReview public asset privacy boundaries, and three-branch venture metadata.

---

### Milestone 2.5: BarnesVentures Domain Rebrand & Reviewed MirrorReview Integration (Completed - v2.2.0)
- [x] **Global Rebrand to BarnesVentures (`BarnesVentures.site`)**: Replaced all public `StrayStromStudios` / `StrayStrom` references across UI, SEO metadata, server prompts, and docs while keeping Firebase project resource IDs intact.
- [x] **Reviewed Cover Story & CXO Article Alignment**: Integrated reviewed 7-page Cover Story, 3-page *"Seeing Around Corners: A Systems Approach to AI Resilience"* essay, Citi Pricing Application SME role, Revature Associate DevOps Engineer role, NorthWestSheds (`NWSheds.com`) parent brand attribution on MiniBarnMaster, and aligned `ExperienceTimeline` `job-card-2..5` + all 6 ventures.

---

### Milestone 2.6: UI Streamlining & AidBase Preparation (Completed - v2.3.0)
- [x] **Removed Interim Ask SRE AI Tool**: Deleted `AskSreAiModal.tsx` and `/api/gemini/consult` ahead of a dedicated AidBase integration.
- [x] **Removed Webpage Reading Mode Overlay**: Removed `.chris-reading-mode` toggles from the dark-slate Bento site while preserving `+10%` text scaling and clarifying `#E2F0D9` + Georgia serif as PDF/DOCX preferences.
- [x] **Resume Deduplication & Favicon**: Consolidated BarnesVentures exclusively in `#ventures-section` and added `/favicon.ico` support.

---

### Milestone 2.7: MirrorReview Lifecycle Hub, ODEN Attribution & Discovery Release (Completed - v2.4.5)
- [x] **Firestore Database Binding & Form Flexibility**: Bound Firestore SDK to provisioned `firestoreDatabaseId`, made Company optional, and upgraded Focus Topic to free-text input.
- [x] **Overview Portrait, Revature Hub & Flow Navigation**: Added portrait to `#astronight-profile-card`, downward blueprint backdrop + Back-to-Top button, and `https://app.revature.com/profile/ChrisBarnes` + 4 Revature PDFs.
- [x] **MirrorReview 5-Stage Hub & Collaborator Proofs**: Refocused `/mirror-review` around B2B deal, 6-phase drafting lifecycle, separated Final Cover / Revision 1 / Archive PDFs (10 total) with Fit-to-Height resizable viewer, text archive, and Dec 17 Coming Soon section.
- [x] **Formal Kayla Glass (RedLotus) & ODEN Nexus Attribution**: Clarified `2026 – Present` Nexus timeline, `ODEN investigative methodology and computational framework`, `"Present, don't conclude"` recognition, and `VentureLineagePanel` ecosystem links.
- [x] **Telemetry, SEO & Public Release Documentation**: Configured GA4/Firebase (`G-N0QKPX8G9P`), Vemetric (`A04avu3zuNVrKvWs`), route-aware SEO tags, JSON-LD, `robots.txt`, `sitemap.xml`, `site.webmanifest`, and updated README/SUPPORT/CHANGELOGs.

---

### Milestone 3: AidBase Integration, GoldenSource SYNC Hub & Venture Sandboxes (In Progress - v2.5.4)
- [x] **AidBase API v1 & Unified Feedback Form Bridge**: Connected server-side AidBase REST API v1 (`AIDBASE_API_KEY`, `AIDBASE_TICKET_FORM_ID`, `AIDBASE_WEBHOOK_SECRET`), masked webhook telemetry, and per-venture `<ab-create-ticket>` / Hosted Portal links.
- [x] **BarnesVentures GoldenSource SYNC Hub & 7+ Q&A Relay**: Added Chris-only GoldenSource SYNC Hub (`server/goldenSource.ts`, `server/syncRelay.ts`), scoped Master Sync Prompt generator, `x-venture-api-key` manifest/relay endpoints, and public TOS/Privacy/Careers backlinks.
- [ ] **Interactive Terminal Sandbox**: Web-based xterm-styled terminal demonstrating automated Python algorithmic trade validation and FIX message parser.
- [ ] **Simulated Chaos Engineering Scenario**: Interactive failure injection scenario (e.g. simulated exchange disconnect) showing automated failover handling and telemetry alerts.
- [ ] **Direct Calendar Booking Integration**: Optional modal integration for scheduling direct 30-minute SRE reliability consultations.
- [ ] **Telemetry Dashboard Widget**: Visual latency distribution chart and synthetic SLA monitor demonstrating Chris's real-time monitoring philosophies.
- [ ] **RapportVerse & Ascend ATS Interactive Sandboxes**: Visual trust-topology demo and deterministic skills-matching sandbox.
