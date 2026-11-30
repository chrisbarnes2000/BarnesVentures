# BarnesVentures Developer Changelog (`CHANGELOG_DEV.md`)

*High-Frequency Engineering Log — Updated on Every Single Work Turn / Task Completion*

---

## [2.4.8] - 2026-11-30
### Luma Events & Substack Community Hub Integration (`v2.4.8`)
- **Server-Side Feed Proxy & Safety Parsers (`server.ts`, `server/community.ts`, `server/communityParsers.ts`, `src/config.ts`, `.env.example`)**:
  - Mounted `GET /api/community/substack`, `GET /api/community/luma`, and `GET /api/community/feed` alongside `STATIC_CONFIG` bounds (`APP_VERSION = '2.4.8'`).
  - Implemented zero-dependency RSS XML (`parseSubstackRssXml`) and RFC 5545 iCalendar (`parseLumaIcsFeed`) parsers with HTML/script tag stripping, handle sanitization (`sanitizeSubstackHandle`, `sanitizeLumaCalendarId`), `https://` + `lu.ma`/`substack.com` host allowlists rejecting internal/private networks, 6.5s timeouts, and 5-minute TTL caching.
  - Added optional env keys (`SUBSTACK_HANDLE`, `SUBSTACK_CUSTOM_DOMAIN`, `LUMA_CALENDAR_ID`, `LUMA_ICS_URL`, `LUMA_EVENT_IDS`, server-only `LUMA_API_KEY`) to `.env.example`.
- **Home Community Section & 8-Item Header Navigation (`src/components/CommunitySection.tsx`, `src/components/SubstackPanel.tsx`, `src/components/LumaEventsPanel.tsx`, `src/components/SiteHeader.tsx`, `src/utils/community.ts`, `src/App.tsx`, `src/types.ts`)**:
  - Added the 8th sticky navigation button (**Community** -> `#community-section`) in `SiteHeader.tsx` and mounted `<CommunitySection />` between Cognitive and Consulting on `/`.
  - Built `SubstackPanel.tsx` (inline official subscribe iframe widget + direct subscribe fallback + up to 4 live RSS essay cards) and `LumaEventsPanel.tsx` (up to 4 chronological event cards with Luma `checkout-button.js` inline RSVP overlay when `evt-*` IDs are present), both rendering crisp unconfigured empty states when env handles are unset.
- **Consent-Gated Community Funnels & Automated Tests (`src/utils/funnels.ts`, `tests/unit/community.test.ts`, `tests/unit/portfolio.test.ts`, `Docs/*`)**:
  - Added `funnel_community_viewed` to `PORTFOLIO_SECTION_FUNNELS` and tracked `community_substack_subscribe`, `community_substack_post_click`, and `community_luma_rsvp_open`.
  - Added 6 Vitest tests in `tests/unit/community.test.ts` and updated `tests/unit/portfolio.test.ts` (22/22 tests passing across 2 suites), incremented `package.json` to `2.4.8`, and updated `Docs/STRUCTURE.md`, `Docs/INDEX_AUDIT.md`, `Docs/INDEX_ANALYTICS_FUNNELS.md`, and `README.md`.

---

## [2.4.7] - 2026-11-29
### Full Portfolio Section Views, Venture Funnels & Community Attribution (`v2.4.7`)
- **Section Views & Community UTM Attribution (`src/utils/funnels.ts`, `src/utils/analytics.ts`, `src/App.tsx`)**:
  - Added `src/utils/funnels.ts` parsing `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, and `ref` / `document.referrer` into normalized attribution context automatically merged onto every GA4 (`G-N0QKPX8G9P`) and Vemetric (`A04avu3zuNVrKvWs`) event.
  - Wired single-shot `IntersectionObserver` section impressions (`useHomeSectionFunnels`, `threshold: 0.25`) emitting `portfolio_section_viewed` and dedicated funnel milestones (`funnel_overview_viewed` through `funnel_consulting_viewed`) with deterministic cleanup.
  - Added route-level funnel events `community_landing`, `venture_page_viewed`, and `mr_hub_viewed` in `src/App.tsx`.
- **Venture, Lineage, Revature, MirrorReview & Lead Funnels (`VenturesSection.tsx`, `VentureDetailPage.tsx`, `VentureLineagePanel.tsx`, `MirrorReviewLandingSection.tsx`, `ExperienceTimeline.tsx`, `ProfileHeroCard.tsx`, `ConsultingSection.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`)**:
  - Instrumented Dedicated Page clicks (`venture_detail_click`), outbound Venture/Secondary/ODEN ecosystem clicks (`venture_external_click`, `oden_ecosystem_click`), sibling switches (`venture_sibling_click`), MirrorReview spotlight clicks (`mr_landing_hub_click`, `mr_landing_pdf_click`), Revature profile/PDF clicks (`experience_resource_click`), profile contact/CTA clicks (`profile_contact_click`, `profile_consult_cta_click`), Consulting form start (`consulting_form_started`), and header/footer nav clicks (`nav_section_click`, `footer_route_click`).
- **Funnel Documentation & Tests (`Docs/INDEX_ANALYTICS_FUNNELS.md`, `tests/unit/portfolio.test.ts`, `Docs/*`)**:
  - Added `/Docs/INDEX_ANALYTICS_FUNNELS.md` with step-by-step Firebase GA4 Explore & Vemetric funnel definitions and UTM templates, plus Vitest test #16 validating attribution sanitization and single-shot section impressions (16/16 passing).

---

## [2.4.6] - 2026-11-29
### Implemented 2-Tier GDPR/ePrivacy Consent Mode v2, GA4 Deduplication & Conversion Events (`v2.4.6`)
- **Google Consent Mode v2 & Consent-Gated Vemetric (`index.html`, `src/utils/consent.ts`, `src/utils/analytics.ts`)**:
  - Set Consent Mode v2 defaults (`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage` = `'denied'`) prior to `gtag('config', 'G-N0QKPX8G9P', { send_page_view: false })` and deferred Vemetric script injection (`cdn.vemetric.com/main.js`, `A04avu3zuNVrKvWs`) until explicit user opt-in.
  - Added `src/utils/consent.ts` (`bv_privacy_consent_v1`) managing **Tier 1 · Strictly Essential** and **Tier 2 · Analytics & Performance** preferences with defensive parsing.
  - Deduplicated GA4 tracking in `src/utils/analytics.ts` by dispatching `page_view` and custom events cleanly once via `gtag` while wiring `setAnalyticsCollectionEnabled` on Firebase Analytics (`getFirebaseAnalytics()`).
- **Accessible 2-Tier Privacy Banner & Modal (`src/components/ConsentBanner.tsx`, `src/components/PrivacyPreferencesModal.tsx`, `src/components/SiteFooter.tsx`, `src/App.tsx`)**:
  - Added non-blocking bottom banner with equal-prominence **Essential Only**, **Manage Tiers**, and **Accept Analytics** controls (`min-h-[44px]`, WCAG 2.1/2.2 AA contrast & focus rings).
  - Added accessible modal (`role="dialog"`, Escape key dismissal, focus management, `role="switch"` toggle) paired with a persistent **Privacy & Cookie Preferences** button in `SiteFooter.tsx`.
- **Expanded Opt-In Event Tracking (`ConsultingSection.tsx`, `ProfileHeroCard.tsx`, `VenturesSection.tsx`)**:
  - Wired `trackAnalyticsEvent` for `consulting_inquiry_submitted`, `consulting_track_selected`, `persona_switched`, `venture_branch_filtered`, and `venture_external_click` (active only when analytics consent is granted).
- **Tests & Versioning (`tests/unit/portfolio.test.ts`, `package.json`, `server.ts`, `README.md`, `Docs/*`)**:
  - Added Vitest test #15 covering default-denied consent invariants, JSON validation, and `syncAnalyticsConsent` toggling (15/15 passing).

---

## [2.4.5] - 2026-11-29
### Public Release Cut (`v2.4.5`), Project README & SEO / Portfolio Meta Files
- **Public Milestone Release Promotion (`Docs/CHANGELOG.md`, `CHANGELOG.md`, `Docs/INDEX_ROADMAP.md`, `Docs/INDEX_MARKETING.md`)**:
  - Promoted unreleased engineering iterations `v2.3.1` through `v2.4.5` into an official public milestone release **`v2.4.5`** across `Docs/CHANGELOG.md` and root `CHANGELOG.md`.
  - Logged Milestone 2.7 (`v2.4.5`) in `Docs/INDEX_ROADMAP.md` and updated `Docs/INDEX_MARKETING.md` social copy and GA4 (`G-N0QKPX8G9P`) / Vemetric (`A04avu3zuNVrKvWs`) / FeedHive telemetry guidance.
- **README & Documentation Alignment (`README.md`, `Docs/README.md`, `SUPPORT.md`, `Docs/STRUCTURE.md`, `Docs/INDEX_AUDIT.md`)**:
  - Updated root `README.md` and `Docs/README.md` to document the founder portrait (`Chris1_e544347d.png`), downward architectural flow + `#btn-back-to-top`, the 5-stage `/mirror-review` hub (10 separated PDFs, Fit-to-Height viewer, text archive, Dec 17 Coming Soon slot), `Barnes Ventures (2025–Present)` vs. `ODEN Nexus (2026–Present)` + formal `Kayla Glass (RedLotus)` attribution, Revature profile & PDFs, optional Consulting form fields, and analytics/SEO configuration.
  - Updated `SUPPORT.md` from legacy `Mentra Collective` wording to current `BarnesVentures` engineering, accessibility, attribution, and Revature Client & Alumni Ambassador channels.
- **Meta, SEO & Route-Aware Metadata (`index.html`, `metadata.json`, `package.json`, `server.ts`, `public/robots.txt`, `public/sitemap.xml`, `public/site.webmanifest`, `src/utils/seo.ts`, `src/App.tsx`)**:
  - Upgraded `index.html` with concise `<title>`, 148-char `<meta name="description">`, canonical link, OpenGraph (`og:type`, `og:site_name`, `og:url`, `og:image`), Twitter Cards (`summary_large_image`), `theme-color`, `site.webmanifest`, and Schema.org JSON-LD (`Person` + `ProfessionalService`) while preserving GA4 (`G-N0QKPX8G9P`) and Vemetric (`A04avu3zuNVrKvWs`).
  - Updated `metadata.json` description (preserving `"name": "StrayStromStudios"`), added `description`/`homepage`/`author`/`keywords` to `package.json` (`v2.4.5`), synced `server.ts` `/api/health` (`2.4.5`), created `public/robots.txt`, `public/sitemap.xml`, `public/site.webmanifest`, and wired `src/utils/seo.ts` (`applyRouteSeoMetadata`) into `src/App.tsx`.
- **Tests (`tests/unit/portfolio.test.ts`)**:
  - Added Vitest test #14 validating `getRouteSeoMetadata` across Home, `/mirror-review`, and `/OdenNexus` routes.

---

## [2.4.4] - 2026-11-28
### Added Founder Portrait Photo to Overview Hero Card (`ProfileHeroCard.tsx`, `mockData.ts`)
- **Portrait Integration (`src/data/mockData.ts`, `src/components/ProfileHeroCard.tsx`)**:
  - Updated `astroNightProfile.avatar` to `/assets/aistudio/Chris1_e544347d.png` and upgraded the Overview hero header badge to render a crisp framed `<img>` portrait (`w-16 h-16 sm:w-20 sm:h-20`, `rounded-2xl`, descriptive WCAG `alt` attribute) with clean fallback handling.
- **Tests & Versioning (`package.json`, `server.ts`, `tests/unit/portfolio.test.ts`, `Docs/*`)**:
  - Bumped `package.json` & `/api/health` to `2.4.4`, added Vitest assertion verifying `astroNightProfile.avatar`, and updated documentation.

---

## [2.4.3] - 2026-11-28
### MirrorReview Revision 1 & Rev 2 PDFs, Final Cover Separation & Published Copy (Coming Soon) Section (`v2.4.3`)
- **4 Collaborator Review & Markup PDFs Integrated (`src/types.ts`, `src/data/mirrorReviewData.ts`)**:
  - Added `MirrorReviewDocumentGroup` (`'final-cover-draft' | 'collaborator-review' | 'draft-archive'`) and integrated the 4 newly submitted PDFs sent to Kayla Glass (RedLotus) & David Jones: Cover Story Revision 1, CXO Article Revision 1, Cover Story Rev 2, and CXO Article Rev 2 (10 safe public/draft PDFs total).
  - Updated `Phase 05` milestone title/summary to confirm Revision 1 PDFs have been sent for collaborator review.
- **Separated Final Cover Draft & Final Published Copy (Coming Soon) (`src/components/MirrorReviewDocSelector.tsx`, `src/components/MirrorReviewPublishedSection.tsx`, `src/components/MirrorReviewPage.tsx`)**:
  - Extracted `MirrorReviewDocSelector` (118 lines, bringing `MirrorReviewPage.tsx` to 402 lines) isolating `Front Cover Placement (Final Draft)` into its own Amber highlight group apart from **Sent to Kayla Glass & David Jones · Revision 1 Review** and **Earlier Drafts, Magazine Spreads & Source Questionnaire**.
  - Added `05. Final Published Magazine Copy (Coming Soon)` (`#mr-published-copy` & `#btn-mr-published-copy`) featuring a Dec 17, 2026 coming-soon status button that flips automatically when `b2bDeal.liveArticleUrl` goes live.
- **Tests & Versioning (`package.json`, `server.ts`, `tests/unit/portfolio.test.ts`, `Docs/*`)**:
  - Bumped `package.json` & `/api/health` to `2.4.3`, updated MirrorReview dataset test assertions for all 10 grouped PDFs (13/13 Vitest passing), and updated docs.

---

## [2.4.2] - 2026-11-28
### ODEN Nexus & MirrorReview Revisions: Formal Kayla Glass (RedLotus) Attribution & Lineage Boundaries (`v2.4.2`)
- **ODEN Nexus Formal Attribution, Timeline & Lineage Panel (`src/types.ts`, `src/data/founder_ventures.json`, `src/data/mockData.ts`, `src/components/VentureLineagePanel.tsx`, `src/components/VentureDetailPage.tsx`, `src/components/VenturesSection.tsx`)**:
  - Updated ODEN Nexus timeline from `2025 – Present` to **`2026 – Present`** (distinguishing Barnes Ventures founding in `2025–Present` from the `2026–Present` ODEN Nexus derivative) and designated Christopher Barnes as `Creator & Lead Architect, ODEN Nexus Enhancements (Derivative of ODEN)`.
  - Formally credited **Kayla Glass (RedLotus)** for conceiving, naming, and developing the original **ODEN (Observational Diagnostic Entry Network)** and its **`ODEN investigative methodology and computational framework`**, linking **Unverifiable Online** (`https://unverifiableonline.com`), **ODEN System** (`https://odensystem.com`), her separate **ODEN-AI Research System** (`https://oden-ai.com`), and **GitHub** (`https://github.com/redlotus5832`).
  - Added `VentureOriginLineage` schema and `VentureLineagePanel.tsx` on `/OdenNexus` contrasting the **Original ODEN Foundation** (`"Present, don't conclude"` human-first approval philosophy, spatial mapping, temporal filtering, March 6 AI Helper spec, structural silence & documentary gap analysis, standalone HTML local-first exports) against **Independent ODEN Nexus Enhancements** (`Guardian` write-time validation / `'Investigative Breadcrumbs'`, `IdentityManager`, judicial node taxonomy, `Temporal Playback Engine`, WebCrypto `AES-GCM` BYOK, `CostOracle`, one-click PII redaction, SQLite persistence, and `Sensory Calm` WCAG AA mode), noting Pro/Enterprise tiers remain inactive pending mutual agreement.
- **MirrorReview Editorial & Plain-Text Archive Sync (`src/data/mirrorReviewData.ts`, `src/data/mirrorReviewTexts.ts`, `src/components/MirrorReviewPage.tsx`)**:
  - Aligned `commonThreadParagraphs`, `pillars[2]`, `essays[0]`/`[2]`, `b2bDeal.launchStatus`, `draftingStages`, `revisionNotes`, and plain-text outputs (`Reviewed Cover Story`, `Reviewed CXO Essay`, `Ventures Manuscript`) with Kayla Glass (RedLotus)'s formal attribution, `"Present, don't conclude"` recognition, Structural Silence vs. Guardian distinction, and hold on final Mirror Review approval pending collaborator review ahead of **Dec 17, 2026**.
- **Tests & Versioning (`package.json`, `server.ts`, `tests/unit/portfolio.test.ts`, `Docs/*`)**:
  - Bumped `package.json` & `/api/health` to `2.4.2`, added test #13 validating ODEN & MirrorReview attribution invariants (13/13 Vitest passing), and updated docs.

---

## [2.4.1] - 2026-11-27
### MirrorReview PDF Preview Fit-to-Height & Resizable Window Height (`MirrorReviewPdfViewer.tsx`, `MirrorReviewPage.tsx`)
- **PDF Fit Mode & Resizable Height (`src/components/MirrorReviewPdfViewer.tsx`, `src/components/MirrorReviewPage.tsx`)**:
  - Extracted `MirrorReviewPdfViewer` (125 lines, keeping `MirrorReviewPage.tsx` at 411 lines) for the `#mr-editorial-pdfs` embed frame (`div:nth-of-type(4) > iframe`).
  - Defaulted the preview iframe URL to `#page=1&view=FitV` (**Fit Height**) and added segmented toolbar toggles for **Fit Height (`FitV`)**, **Fit Page (`Fit`)**, and **Fit Width (`FitH`)**, with keyed iframe remounting on fit-mode/document transitions so browser PDF viewers apply the selected fit immediately.
  - Increased the default preview height from `520px` to `76vh` (`min-h-[680px]`), added height presets (**`520px`**, **`76vh`**, **`92vh`**), and enabled vertical drag-resizing (`resize-y`, `min-h-[420px] max-h-[1200px]`) directly on the iframe.

---

## [2.4.0] - 2026-11-27
### MirrorReview B2B Deal, Editorial Drafting & Final Release Hub + Firebase/GCP & Vemetric Analytics
- **MirrorReview Dedicated Page Refocus (`src/components/MirrorReviewPage.tsx`, `src/data/mirrorReviewData.ts`, `src/types.ts`)**:
  - Replaced the duplicate magazine-essay layout on `/mirror-review` with a structured 4-stage showcase covering: **01. B2B Deal & Commercial Scope** (`#mr-b2b-deal`: Pay-After-Publication terms, 100% advertiser copyright & self-reuse rights, permanent do-follow SEO backlink, deliverables status, and readership reach without exposing private signed contracts/invoices/emails); **02. Editorial Drafting & Revision Lifecycle** (`#mr-editorial-drafting`: 6 production phases and QA coach revision log); **03. Final Product Release & Editorial Proofs** (`#mr-editorial-pdfs`: pending/live URL launch slot and interactive PDF viewer for 6 public/draft PDFs including `Front Cover Placement`, `Cover Story Magazine Spread (Nov 20 Rev)`, `Reviewed Cover Story Manuscript`, `Reviewed CXO Article`, `BarnesVentures Feature Copy`, and `MR IQ`); and **04. Text-Only Drafts & Final Output Archive**.
- **Text-Only Drafts & Final Output Archive (`src/components/MirrorReviewTextArchive.tsx`, `src/data/mirrorReviewTexts.ts`)**:
  - Added accessible bottom archive section (`#mr-text-only-archive`) with selector tabs for `Reviewed Cover Story`, `Reviewed CXO Essay`, `Ventures Manuscript`, and `Original Q&A Draft`, complete with clipboard copy (`aria-live="polite"`) and client-side `.txt` Blob download.
- **Firebase/GCP & Vemetric Analytics Tracking (`index.html`, `firebase-applet-config.json`, `src/utils/firebase.ts`, `src/utils/analytics.ts`, `src/App.tsx`, `package.json`, `server.ts`)**:
  - Configured Google/Firebase/GCP Measurement ID **`G-N0QKPX8G9P`** in `index.html` (`gtag.js`), `firebase-applet-config.json`, and `src/utils/firebase.ts` (`getFirebaseAnalytics()` using `firebase/analytics` `isSupported()` + `getAnalytics()`), alongside Vemetric project token **`A04avu3zuNVrKvWs`** (`https://cdn.vemetric.com/main.js`).
  - Added `src/utils/analytics.ts` (`trackPageView`, `trackAnalyticsEvent`) wired into `src/App.tsx` route changes and bumped `package.json` & `/api/health` to `2.4.0`.
- **Automated Tests (`tests/unit/portfolio.test.ts`)**:
  - Updated MirrorReview invariants for 6 proofs, `b2bDeal`, `draftingStages`, `revisionNotes`, zero `straystrom` leak across public data, and added test #12 verifying `mirrorReviewTextOutputs` and `G-N0QKPX8G9P` / `A04avu3zuNVrKvWs` analytics constants (12/12 passing).

---

## [2.3.4] - 2026-11-27
### Consulting Form Updates: Optional Company & Free-Text Focus Topic Input (`ConsultingSection.tsx`)
- **Company / Organization Optional (`src/components/ConsultingSection.tsx`)**:
  - Updated `#consulting-affiliation` label to `Company / Organization (Optional)`, removed `required` / `aria-required="true"`, and removed `!affiliation.trim()` from `handleSubmit` required-field blocking while keeping bounded string serialization (`affiliation.trim().slice(0, 128)`) compatible with `firestore.rules`.
- **Focus Area / Topic Input (`src/components/ConsultingSection.tsx`)**:
  - Replaced `select#consulting-topic` dropdown with a text `input#consulting-topic` (`maxLength={128}`), keeping Advisory Track card clicks wired to prefill the input and falling back to `'General Architectural Inquiry'` if submitted blank.

---

## [2.3.3] - 2026-11-27
### Added Revature Profile URL & Portfolio/Ambassador PDF Links (`ExperienceTimeline.tsx`, `mockData.ts`, `types.ts`)
- **Schema & Data Integration (`src/types.ts`, `src/data/mockData.ts`)**:
  - Added `ExternalResourceLink` interface and optional `profileUrl` / `resources` arrays to `WorkExperienceItem` and `VolunteerLeadershipItem`.
  - Linked **`https://app.revature.com/profile/ChrisBarnes`** across `Citi (via Revature)`, `Revature` (`Associate DevOps Engineer`), and `Revature` (`Client & Alumni Ambassador`).
  - Integrated all 4 Revature PDF attachments (`/assets/aistudio/RevaturePro_-_Portfolio_8da1b603.pdf`, `/assets/aistudio/_AmbassadorAbout-ChrisBarnes_2762c2f5.pdf`, `/assets/aistudio/Revature_Software_Engineer_Client_Ambassador_Program_Briefing_e9b803b3.pdf`, and `/assets/aistudio/RevatureWinterGathering_NY_NJ_20241219_1700-1900_9e63c501.pdf`) plus verified RevaturePro EKS Blue-Green / Head of Monitoring and Client Ambassador highlights.
- **Accessible Link Presentation (`src/components/ExperienceTimeline.tsx`, `package.json`, `server.ts`)**:
  - Added compact `ResourceLinksRow` subcomponent rendering accessible external profile and PDF action links (`min-h-[44px]`, `whitespace-nowrap`, descriptive `aria-label`, `focus-visible:ring-2`), replaced pill capsule on company names with clean inline typographic separator (`·`), and bumped `package.json` & `/api/health` to `2.3.3`.
- **Automated Tests (`tests/unit/portfolio.test.ts`)**:
  - Added Vitest assertion verifying `https://app.revature.com/profile/ChrisBarnes` and all 4 Revature `/assets/aistudio/...` PDF paths (11/11 passing).

---

## [2.3.2] - 2026-11-27
### Added Downward Architectural Background Flow & Back-to-Top Control (`PageBackgroundFlow.tsx`, `BackToTopButton.tsx`, `scroll.ts`)
- **Downward Visual Pull Background (`src/index.css`, `src/components/PageBackgroundFlow.tsx`, `src/App.tsx`)**:
  - Replaced flat background with `.portfolio-page-canvas` vertical tonal gradient, subtle masked `.portfolio-blueprint-grid`, central architectural spine (`.portfolio-center-spine`) with compositor-only `.portfolio-flow-streak` animation (`prefers-reduced-motion` compliant), spaced downward chevrons, and staggered atmospheric glow pools.
  - Added `#btn-scroll-past-overview` (`Continue down to MirrorReview & Ventures`) below `ProfileHeroCard` with a downward gradient stem guiding visitors into `#mirror-review-section`.
- **Back-to-Top Button Past Overview (`src/components/BackToTopButton.tsx`, `src/utils/scroll.ts`, `src/App.tsx`)**:
  - Added `shouldShowBackToTop` helper detecting when `#astronight-profile-card` scrolls past the sticky header (`bottom <= 88px`) on Home or past `320px` on sub-pages, rendering `#btn-back-to-top` (`min-h-[44px]`, `focus-visible` ring, smooth scroll with reduced-motion fallback and focus restoration).
- **Tests (`tests/unit/portfolio.test.ts`)**:
  - Added Vitest boundary coverage for `shouldShowBackToTop` and `computeScrollProgress` (10/10 passing).

---

## [2.3.1] - 2026-11-27
### Fixed Firestore Database ID Binding (`src/utils/firebase.ts`, `ConsultingSection.tsx`)
- **Firestore Database Configuration Fix (`src/utils/firebase.ts`)**:
  - Updated `getFirestore(app, firebaseConfig.firestoreDatabaseId)` so the Firestore client targets the provisioned database (`ai-studio-straystromstudio-e30c3a2b-ed40-479f-8b7c-5a91eeb844a9`) instead of `(default)`, resolving the startup `"Please check your Firebase configuration."` offline error.
  - Guarded startup `testConnection()` check for browser execution (`typeof window !== 'undefined'`) and pruned unused Auth popup imports.
- **Form Payload Volumetric Bounds (`src/components/ConsultingSection.tsx`)**:
  - Added `maxLength` attributes and `.slice(...)` truncation on `fullName`, `email`, `affiliation` (`<= 128`), and `message` (`<= 2000`) matching `firestore.rules`.
- **Automated Test Verification (`tests/unit/portfolio.test.ts`)**:
  - Added Vitest assertion verifying `db` binds to `firebaseConfig.firestoreDatabaseId`.

---

## [2.3.0] - 2026-11-27
### Removed Ask SRE AI Tool & Webpage Chris's Reading Mode Overlay (`v2.3.0`)
- **Ask SRE AI Removal Ahead of Planned AidBase Integration (`src/components/AskSreAiModal.tsx` deleted, `src/App.tsx`, `server.ts`, Components)**:
  - Deleted `src/components/AskSreAiModal.tsx` and removed `onOpenAiConsult` triggers across `SiteHeader.tsx`, `ProfileHeroCard.tsx`, `MirrorReviewLandingSection.tsx`, `MirrorReviewPage.tsx`, `VenturesSection.tsx`, and `VentureDetailPage.tsx`.
  - Removed `/api/gemini/consult`, `aiConsultCache`, and `getGeminiClient` from `server.ts` and updated `/api/health` version to `"2.3.0"`.
- **Chris's Reading Mode Webpage Removal & PDF/DOCX Clarification (`src/index.css`, `src/App.tsx`, `SiteHeader.tsx`, `ProfileHeroCard.tsx`, `MirrorReviewPage.tsx`, `NeurodiversitySection.tsx`, `src/data/mockData.ts`)**:
  - Removed the `.chris-reading-mode` CSS block and all webpage reading-theme toggles (`#btn-nav-toggle-chris-reading`, `#btn-toggle-chris-reading`, `#btn-neurodiversity-reading-toggle`, and sensory popover row) that degraded dark-slate Bento readability, while keeping the `Enlarge Text Size` accessibility control in `SiteHeader.tsx`.
  - Clarified in `NeurodiversitySection.tsx` and `mockData.ts` (`accommodations[0]`) that the soft-green tint (`#E2F0D9`) and Georgia serif typography are Christopher's preference for PDF and DOCX documents rather than a webpage overlay.
- **Favicon & Verification (`index.html`, `package.json`, `tests/unit/portfolio.test.ts`)**:
  - Added `<link rel="icon" type="image/x-icon" href="/favicon.ico" />` to `index.html`, bumped `package.json` to `2.3.0`, and added Vitest assertion validating PDF/DOCX document preference wording.

---

## [2.2.2] - 2026-11-27
### Deduplicated Founder Ventures From Resume Section (`ExperienceTimeline.tsx`, `mockData.ts`)
- **Resume Section Streamlining (`src/data/mockData.ts`, `src/components/ExperienceTimeline.tsx`)**:
  - Removed the 6 `BarnesVentures` entries from `cvDetails.workExperience` so founder ventures are featured once in `#ventures-section` (with direct dedicated-page routes and live external links) rather than duplicated below.
  - Kept `#experience-section` focused on industry employment history (`Citi (via Revature)`, `Revature`, and `New Harmony Cafe`) and simplified `ExperienceTimeline.tsx` accordingly.
- **Automated Test Verification (`tests/unit/portfolio.test.ts`)**:
  - Updated test assertion verifying `workExperience` holds the 3 industry roles without duplicating `BarnesVentures` entries.

---

## [2.2.1] - 2026-11-27
### Merged BarnesVentures Parent Card & Venture Sub-Cards (`ExperienceTimeline.tsx`)
- **Timeline Refactor (`src/components/ExperienceTimeline.tsx`)**:
  - Replaced 6 separate `BarnesVentures` top-level cards (`job-card-2`..`job-card-7`) with a single parent `BarnesVentures` card (`#job-card-barnesventures`) displaying one unified `BarnesVentures` badge and a responsive 2-column grid of nested venture sub-cards (`#job-card-2`..`#job-card-7`).
  - Added bounded deterministic helper `partitionTimelineEntries` (`MAX_TIMELINE_ENTRIES = 30`) and `extractVentureSubTitle`, keeping Citi (`#job-card-0`), Revature (`#job-card-1`), and New Harmony Cafe (`#job-card-8`) as standalone timeline cards.
- **Automated Test Verification (`tests/unit/portfolio.test.ts`)**:
  - Added Vitest assertion validating `[single, single, barnes-ventures-group(6), single]` partitioning and sub-title extraction.

---

## [2.2.0] - 2026-11-27
### BarnesVentures Rebrand, ExperienceTimeline Focus Updates & Reviewed MirrorReview Alignment
- **Domain & Brand Rebrand (`SiteHeader.tsx`, `SiteFooter.tsx`, `MirrorReviewPage.tsx`, `mirrorReviewData.ts`, `index.html`, `package.json`, `server.ts`, Docs)**:
  - Replaced all public `StrayStromStudios` and `StrayStrom` references with `BarnesVentures` (`BarnesVentures.site`), updated header emblem (`SS` -> `BV`), updated `index.html` `<title>`/`og:title`, and updated `package.json` (`barnesventures` `v2.2.0`).
  - Preserved `metadata.json` `"name"` and `firebase-applet-config.json` `"projectId": "straystromstudios"` per platform/Firebase resource constraints.
- **Focused Experience Timeline & Portfolio Coverage (`src/data/mockData.ts`, `src/components/ExperienceTimeline.tsx`, `src/data/founder_ventures.json`)**:
  - Updated `workExperience[0]` (Citi Equity Derivatives Pricing Application SME, <5s feed failover, five-whys RCAs) and `workExperience[1]` (Revature `Associate DevOps Engineer`).
  - Updated focused `job-card-2..5` (`RapportVerse`, `Ascend ATS`, `Mentra Collective`, `ODEN Nexus`) under the `BarnesVentures` umbrella with MirrorReview-reviewed architectural specifics (Universal Trust Equation, Dobby Border, Privacy Cloak, Material Shift Engine, Three-Tier Prompt Matrix, bounded Monte Carlo, Chris Reading Mode, Guardian write-time validation, Investigative Breadcrumbs, BYOK, RedLotus `OdenSystem.com` attribution), and added `MiniBarnMaster` (under parent brand `NorthWestSheds` / `https://nwsheds.com/`) and `LifeCreatesArt` at indices 6–7.
- **Reviewed MirrorReview Editorial Integration (`src/data/mirrorReviewData.ts`, `src/components/MirrorReviewPage.tsx`)**:
  - Integrated `/assets/aistudio/MR_Cover_Story_Christopher_Barnes_-_Reviewed_ea23996b.pdf` and `/assets/aistudio/MR_CXO_Article__Christopher_Barnes_-_Reviewed_ee03dae3.pdf` into `mirrorReviewFeature.documents` (4 public editorial proofs total) and expanded `essays` to 4 sections matching the reviewed CXO article (*Seeing Around Corners*, *AI Resilience: An Amplifier, Not a Replacement*, *Designing for Resilience From Day One*, *Observability & A Systems Mindset*).
- **Automated Tests & Governance (`tests/unit/portfolio.test.ts`, `Docs/INDEX_AUDIT.md`)**:
  - Expanded Vitest invariants to 7 tests validating `workExperience` alignment, `NorthWestSheds` secondary link, 4 editorial proofs, and zero `StrayStrom` leaks across public data modules.

---

## [2.1.0] - 2026-11-24
### Barnes Ventures Three-Branch Expansion, Dedicated Routes & MirrorReview Editorial Hub
- **Deterministic SPA Routing (`src/utils/routing.ts`, `src/App.tsx`, `src/components/SiteHeader.tsx`, `src/components/SiteFooter.tsx`)**:
  - Extracted `SiteHeader` (216 lines) and `SiteFooter` (79 lines) to bring `src/App.tsx` down to 279 lines (under 500-line Power of 10 limit).
  - Implemented bounded History API route resolution (`resolveRoute`, `getCanonicalPath`, `normalizePathname`) supporting `/`, `/mirror-review`, `/RapportVerse`, `/Ascend-ATS`, `/Mentra-Collective`, `/MiniBarnMaster`, `/LifeCreatesArt`, and `/OdenNexus` with `popstate` cleanup and focus restoration on `<main>`.
  - Added `MirrorReview` (`#mirror-review-section`) to `NAV_SECTIONS` (7 items total) with scrollspy and active-route highlighting.
- **Barnes Ventures Three-Branch Taxonomy & Dedicated Pages (`src/data/founder_ventures.json`, `src/components/VenturesSection.tsx`, `src/components/VentureDetailPage.tsx`)**:
  - Updated all 6 ventures with `branch` (`neurodiverse-support`, `family-ventures`, `legal-educational`), `stage` (pre-revenue / open-beta / open-source community edition), `routePath`, `liveUrl`, and editorial problem/DevOps/lesson narratives.
  - Added live links (`https://Rapprt.space/`, `https://ascend-ats.ai.studio/`, `https://mentra-collective.ai.studio/`, `https://minibarnmaster.ai.studio/`, `https://lifecreatesart.ai.studio/`, `https://oden-nexus.ai.studio/`) plus `https://odensystem.com/` and RedLotus (`Artistic_Guide3656`) attribution on ODEN Nexus.
- **MirrorReview 2026 Landing Section & Editorial Hub (`src/data/mirrorReviewData.ts`, `src/components/MirrorReviewLandingSection.tsx`, `src/components/MirrorReviewPage.tsx`)**:
  - Built dedicated `#mirror-review-section` on `/` and `/mirror-review` editorial hub featuring public editorial PDF previews (Cover Page, Cover Story Spread, and Barnes Ventures Feature—strictly excluding private contract/invoice/email files), Common Thread pillar mapping, and three Executive Thought Leadership essays.
- **Reading Mode & AI Context (`src/index.css`, `server.ts`)**:
  - Enhanced `.chris-reading-mode` contrast rules for inline links, CTA links, and `<code>` blocks.
  - Updated `/api/gemini/consult` system prompt and fallback responses with MirrorReview 2026 and Barnes Ventures details.
- **Verification**:
  - `npm test`: 6/6 Vitest unit tests passed.
  - `npm run lint` (`tsc --noEmit`) & `compile_applet`: verified zero errors/warnings.

---

## [2.0.6] - 2026-09-16 10:15:00 UTC
### Firebase Connection Configuration Migration to `straystromstudios`
- **Firebase Configuration Update (`firebase-applet-config.json`)**:
  - Updated configuration parameters to the dedicated `straystromstudios` Firebase project:
    - `projectId`: `"straystromstudios"`
    - `appId`: `"1:551129626303:web:6cf66535e7489b73e7380a"`
    - `apiKey`: `"AIzaSyB3nmzks-IELg0_uOiibsEhc7WsTQyePVQ"`
    - `authDomain`: `"straystromstudios.firebaseapp.com"`
    - `storageBucket`: `"straystromstudios.firebasestorage.app"`
    - `messagingSenderId`: `"551129626303"`
    - `measurementId`: `"G-N0QKPX8G9P"`
- **Rules Deployment & Verification**:
  - Successfully deployed `firestore.rules` to project `straystromstudios`.
  - Verified `src/utils/firebase.ts` client initialization against the new config.
  - Verified with `npm run lint` (`tsc --noEmit`) and `compile_applet` (0 errors, 0 warnings).

---

## [2.0.5] - 2026-09-15 21:55:00 UTC
### Full WCAG 2.2 AA & Speechify Screen Reader Accessibility Overhaul
- **Speechify & Screen Reader Optimization**:
  - `src/components/VenturesSection.tsx`: Structured filter tabs with `role="tablist"`, `role="tab"`, `aria-selected`, and `role="tabpanel"`. Added semantic `<article>` cards, `aria-labelledby`, and `aria-hidden="true"` on decorative icons.
  - `src/components/ExperienceTimeline.tsx`: Converted timeline cards to `<article>` tags inside a semantic `role="feed"`. Enforced `aria-labelledby` linking to role titles and added semantic sub-sections with `<section aria-labelledby="...">` for Education and Community Leadership.
  - `src/components/CompetenciesMatrix.tsx`: Wrapped competency groupings in `<article>` containers with `aria-labelledby` and descriptive `aria-label` lists for screen reader navigation.
  - `src/components/NeurodiversitySection.tsx`: Added `aria-pressed` states on the Chris Reading Mode toggle, explicit accessible names, and structured `<section>` groupings for cognitive strengths and workplace accommodation standards.
  - `src/components/ConsultingSection.tsx`: Associated all form inputs with explicit `<label htmlFor="...">` and `id` attributes, added `aria-required="true"`, dynamic `role="status"` live region for submission confirmation, and `role="alert"` for error feedback.
  - `src/components/AskSreAiModal.tsx`: Enforced accessible dialog semantics (`role="dialog"`, `aria-modal="true"`, `aria-labelledby="dialog-title-ai-consult"`), Escape key listener for dismissal, and keyboard focus outlines. Fixed trailing syntax parenthesis.
  - `src/App.tsx`: Ensured semantic `<header role="banner">`, `<main role="main">`, `<footer role="contentinfo">`, and accessible dropdown menus with `aria-expanded` and `aria-haspopup="true"`.
- **Verification & Power of 10 Invariants**:
  - `npm run lint` (`tsc --noEmit`): 0 warnings, 0 errors.
  - `npm test`: 4/4 passing vitest unit tests.
  - `compile_applet`: Production build succeeded.

---

## [2.0.4] - 2026-09-15 21:30:00 UTC
### Dynamic Header Scrollspy & Active Section Highlighting
- **Dynamic Header Highlighting (`src/App.tsx`)**:
  - Engineered dynamic scrollspy integration using `requestAnimationFrame` with passive scroll listener and bounded iteration safety ceiling (`i < NAV_SECTIONS.length && i < 10`).
  - Implemented boundary handling: auto-highlights `Overview` at document top (`scrollY < 100`) and `Consulting` at document bottom (`windowHeight + scrollY >= docHeight - 80`).
  - Added smooth scroll offset compensation (`headerOffset = 76`) accounting for sticky header height.
- **Targeted Element & Navigation Styling**:
  - Re-styled the `<nav>` container (CSS Selector 7) with a dark segmented pill chassis (`bg-slate-950/70 border border-slate-800/90 backdrop-blur-sm`).
  - Updated all 6 navigation buttons (CSS Selectors 1–6):
    1. `nav-btn-overview` -> `astronight-profile-card`
    2. `nav-btn-ventures` -> `ventures-section`
    3. `nav-btn-experience` -> `experience-section`
    4. `nav-btn-competencies` -> `competencies-section`
    5. `nav-btn-cognitive` -> `neurodiversity-section`
    6. `nav-btn-consulting` -> `consulting-section`
  - High-contrast visual active highlight:
    - Default mode: `bg-sky-500/20 text-sky-300 border-sky-500/40 shadow-sm font-bold` with glowing pulse indicator (`bg-sky-400 animate-pulse`).
    - Chris's Reading Mode: Seamlessly inherits soft-green palette (`bg-emerald-700/30 text-emerald-200 border-emerald-500/50`).
    - Inactive: Subdued `text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border-transparent`.
- **Accessibility & ARIA Support**:
  - Programmatic `aria-current="page"` on active section button.
  - Visible keyboard focus rings (`focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1 focus-visible:ring-offset-slate-900 outline-none`).
- **Post-Refactor Automated Testing (`tests/unit/portfolio.test.ts`)**:
  - Added test case validating `NAV_SECTIONS` configuration and 6 matching DOM element IDs.
  - Test suite passing: 4/4 passed in vitest.
- **Verification**:
  - `npm test`: 100% passing.
  - `npm run lint` (`tsc --noEmit`): 0 warnings, 0 errors.
  - `compile_applet`: Production build succeeded.

---

## [2.0.3] - 2026-09-15 21:05:00 UTC
### 6-Venture Portfolio Ecosystem & Authoritative Narrative Alignment
- **Venture Expansion (`src/data/founder_ventures.json` & `src/data/mockData.ts`)**:
  - Imported and synchronized all 6 ventures into `mockData.ts` from `founder_ventures.json`:
    1. **RapportVerse** (`flagship`): Authentic networking with communication topology & graph analytics.
    2. **Ascend ATS** (`flagship`): Privacy-first applicant tracking with deterministic skills matching & candidate accommodation workflows.
    3. **Mentra Collective** (`flagship`): Accessible quantitative modeling terminal with decoupled options analytics.
    4. **ODEN Nexus** (`investigative`): Open Data & Evidence Network, forensic timeline graphing engine for investigative journalism & FOIA.
    5. **MiniBarnMaster** (`climate`): Climate-engineered structural planning engine for PNW agricultural sheds & geodesic domes.
    6. **LifeCreatesArt** (`fine-art`): Fine art preservation & cataloging engine with client-side WebAssembly HEIC transcoding.
- **Narrative Alignment & Identity (`src/types.ts` & `src/components/ProfileHeroCard.tsx`)**:
  - Implemented authoritative hero tagline: *"I see systems where others see only code."*
  - Added subtitle and verified pronouns (`He/They`).
  - Integrated sponsorship callout banner: *"Seeking sponsors, not just employers—leaders who understand that inclusion isn't simply about accommodation, but about unlocking perspectives that see around corners."*
- **Filterable Ventures UI (`src/components/VenturesSection.tsx`)**:
  - Added responsive filter tabs: *All Ventures*, *Flagship Platforms*, *Investigative Graph (ODEN)*, *Climate & Domes (MiniBarnMaster)*, and *Fine Art & Wasm (LifeCreatesArt)*.
  - Implemented category-specific badges with distinct semantic colors and borders.
  - Added support for client attribution tags (e.g., *Client: Robert Barnes*), active date indicators, and domain-specific tech chips (Wasm, Canvas, Graphology).
- **Backend & AI Consultant Synchronization (`server.ts`)**:
  - Updated `/api/gemini/consult` prompt and fallback responses with all 6 ventures, client histories, and sponsorship philosophy.
- **Testing & Post-Refactor Invariants (`tests/unit/portfolio.test.ts`)**:
  - Created automated test suite with Vitest verifying identity invariants, all 6 venture items, category distributions, and AstroNight gaming items.
  - Test suite passing: 3/3 passed in 312ms.
- **Verification**:
  - `npm test`: 100% passing.
  - `npm run lint` (`tsc --noEmit`): 0 warnings, 0 errors.
  - `npm run build`: Production bundle successful.

---

## [2.0.2] - 2026-09-15 20:45:00 UTC
### Dual-Persona Architecture: Christopher Barnes (SRE Lead) & AstroNight (Gaming Creator)
- **Persona Delineation Architecture (Approach 1 Approved & Implemented)**:
  - **Type Contracts (`src/types.ts`)**:
    - Added `GamingFocusItem` interface (`id`, `name`, `genre`, `tagline`, `focus`, `highlights`, `icon`, `status`).
    - Added `GamingProfile` interface (`tag`, `title`, `bio`, `platforms`, `games`).
    - Extended `FounderProfile` with optional `gamingProfile?: GamingProfile`.
  - **Data Integration (`src/data/mockData.ts`)**:
    - Updated `astroNightProfile.bio` to reflect creator focus across procedural sandboxes and strategic games.
    - Added structured `gamingProfile` defining:
      * **Hytale**: Adventure RPG & world-building, server architecture, modding systems.
      * **Minecraft**: Technical sandbox, complex Redstone computational logic, automated farming, SMP.
      * **Chess**: Classical & rapid strategy, spatial board geometry, cognitive pattern recognition.
    - Merged full ex-Citi Equity Derivatives (EQD) track record (99.98% availability, $2.5M+/day desk flow, 30% MTTR reduction, follow-the-sun APAC/EMEA/NAM support) into the professional profile.
  - **UI Implementation (`src/components/ProfileHeroCard.tsx`)**:
    - Replaced generic toggle labels with `🛠️ Christopher Barnes, SRE` and `🎮 AstroNight (Gaming Tag)`.
    - Implemented conditional rendering on right column:
      * **Christopher Barnes Mode**: Displays ex-Citi EQD SRE production scorecard with 99.98% availability, $2.5M+/day flow, -30% MTTR, -60% repeat incidents, and follow-the-sun model.
      * **AstroNight Mode**: Displays Gaming Focus Matrix (Hytale, Minecraft, Chess) with tags, status chips, highlights, and direct community links (YouTube, Discord).
    - Added quick AI prompt adaptation ("Ask AI Avatar" switches prompt between gaming focus and Citi uptime).
  - **Server AI Prompting & Fallbacks (`server.ts`)**:
    - Updated intelligent fallback to recognize gaming keywords (`astronight`, `hytale`, `minecraft`, `chess`, `youtube`, `discord`).
    - Updated Gemini 2.5 Flash system prompt to separate Christopher Barnes (senior SRE lead, ex-Citi EQD) from AstroNight (tactical gaming and sandbox creator).
  - **Verification**:
    - Type check passed with 0 errors (`tsc --noEmit`).
    - Production bundle build passed (`npm run build`).

---

## [2.0.1] - 2026-09-15 20:25:00 UTC
### Architecture & Governance Upgrade (Safety-Critical & WCAG AA Protocol)
- **Agent Instructions Overhaul (`AGENTS.md`)**:
  - Implemented Senior Software Architect (Strategy Mode) & Safety-Critical Engineering Lead workflow.
  - Formally codified NASA JPL "Power of 10" Safety-Critical Software Rules (deterministic flow, loop bounds, memory lifecycle, 60-line function limits, 2 assertions/function, minimal scope, return validation, static config constants, <=2 indirection levels, zero-warning compilation).
  - Codified mandatory Post-Refactor Protocol (automated unit tests in `/tests/unit/*.test.ts`, scorecard re-auditing, green test/lint/build suite verification).
  - Codified WCAG 2.1 & 2.2 Level AA accessibility invariants across Perceivable, Operable, Understandable, and Robust criteria.
  - Implemented Dual-Cadence Changelog governance (`CHANGELOG_DEV.md` high-frequency vs. `CHANGELOG.md` milestone frequency, with version drift detection).
- **Documentation Suite Expansion**:
  - Created `/Docs/CHANGELOG_DEV.md` (this high-frequency engineering log).
  - Created `/Docs/CHANGELOG.md` (public milestone release history).
  - Created `/Docs/INDEX_AUDIT.md` (safety scorecard, Power of 10 compliance, WCAG AA compliance, and modularity metrics).
  - Created `/Docs/INDEX_MARKETING.md` (LinkedIn, X/Twitter, and Discord social copy templates, positioning Chris Barnes's SRE track record).
  - Updated `/Docs/README.md` and `/Docs/STRUCTURE.md` to reflect full documentation suite.

---

## [2.0.0] - 2026-09-15 20:15:00 UTC
### Initial Portfolio Architecture (now BarnesVentures)
- **Root Pivot**: Refactored application into the official engineering portfolio for Christopher (Chris) Barnes (**AstroNight**), now unified under BarnesVentures.
- **Core Components Created**:
  - `src/components/ProfileHeroCard.tsx`: Centered `#astronight-profile-card` with instant toggle between AstroNight SME and Christopher Barnes SRE.
  - `src/components/VenturesSection.tsx`: Showcased RapportVerse, Ascend ATS, Mentra Collective, and New Harmony Cafe.
  - `src/components/ExperienceTimeline.tsx`: Detailed Citi Equity Derivatives 99.98% uptime, Revature DevOps, education, and volunteer leadership.
  - `src/components/CompetenciesMatrix.tsx`: High-reliability SRE, DevOps/IaC, FinTech/FIX, and Distributed Cloud Architecture.
  - `src/components/NeurodiversitySection.tsx`: Dyslexia/Dyscalculia holistic pattern recognition and live `chris-reading-mode` toggle.
  - `src/components/ConsultingSection.tsx`: Advisory track selector and direct Firestore intake to `vetted_requests`.
  - `src/components/AskSreAiModal.tsx`: Gemini 2.5 Flash technical advisor modal.
- **Server Route Added**:
  - `server.ts`: Added `/api/gemini/consult` server-side proxy route with fallback handling.
- **Pruning**:
  - Removed deprecated components (`PodsTab.tsx`, `OptionsCornerTab.tsx`, `SustainabilityTab.tsx`, `OnboardingTab.tsx`, `RulebookTab.tsx`, `VettedPortalTab.tsx`, `AstroMirrorTab.tsx`, `blackScholes.ts`).
- **Compilation & Verification**:
  - Verified `tsc --noEmit` and `vite build` completed with zero warnings and zero errors.
