# BarnesVentures Directory Structure

```
/
├── server.ts                              # Express server with Vite middleware & portfolio/community APIs
├── server/
│   ├── aidbase.ts                         # AidBase REST API v1 proxy, form/URL sanitizer & webhook telemetry ring
│   ├── community.ts                       # Substack/Luma TTL cache & upstream fetch orchestrator
│   ├── communityParsers.ts                # SSRF host allowlist, handle sanitization, RSS XML & ICS parsers
│   ├── firebaseTokenVerify.ts             # Cryptographic Firebase ID token verifier for admin Bearer auth
│   ├── goldenSource.ts                    # GoldenSource manifest compiler & Master Sync Prompt builder
│   ├── idme.ts                            # ID.me OAuth 2.0 / OIDC endpoints, callback postMessage bridge & assertion validator
│   ├── idmeCrypto.ts                      # PKCE S256, provider host allowlist, 16+ age claim check & HMAC assertion signing
│   ├── syncRelay.ts                       # 7+ venture SYNC roster store, deterministic Q&A relay & venture sync APIs
│   └── ventureApi.ts                      # 6-Venture API key registry, POST /api/ventures/confirm-member & audit log ring
├── package.json                           # Package metadata, SEO keywords & scripts (barnesventures v2.5.4)
├── .env.example                           # Environment variable template (Gemini, Substack, Luma, ID.me, AidBase & Venture keys)
├── eslint.config.mjs                      # ESLint flat config validating Firestore security rules
├── firebase-blueprint.json                # Intermediate schemas (vetted_requests, pods, member_*, venture_api_*, venture_sync_*)
├── security_spec.md                       # Firestore ABAC threat model & Dirty Dozen security invariants
├── metadata.json                          # AI Studio applet configuration & permissions
├── index.html                             # HTML entry with SEO/OG/Twitter/JSON-LD, manifest, GA4 & Vemetric
├── README.md                              # Root portfolio overview, venture taxonomy & developer setup guide
├── SUPPORT.md                             # Contributor & human support guidelines for BarnesVentures
├── firestore.rules                        # Cloud Firestore Eight-Pillars hardened security rules
├── firebase-applet-config.json            # Firebase client credentials
├── AGENTS.md                              # Agent persistent persona, workflow, Power of 10 & WCAG rules
├── GEMINI.md                              # Gemini model selection & proxy integration guide
├── CHANGELOG.md                           # Root release history & migration changelog
├── Docs/
│   ├── README.md                          # Architecture overview & documentation index
│   ├── CHANGELOG_DEV.md                   # High-frequency developer log (updated every turn)
│   ├── CHANGELOG.md                       # Milestone public changelog
│   ├── STRUCTURE.md                       # Directory mapping & file tree
│   ├── INDEX_ROADMAP.md                   # SRE consulting roadmap & complexity triggers
│   ├── INDEX_AUDIT.md                     # NASA JPL Power of 10 & WCAG AA scorecard
│   ├── INDEX_MARKETING.md                 # Social broadcast, LinkedIn copy & marketing playbook
│   └── INDEX_ANALYTICS_FUNNELS.md         # Firebase GA4 & Vemetric funnel definitions & UTM guide
├── public/
│   ├── favicon.ico                        # Site favicon icon
│   ├── robots.txt                         # Search crawler allow directives & sitemap reference
│   ├── sitemap.xml                        # Canonical route index for home, MirrorReview, 6 ventures, /Privacy-Policy, /Terms-of-Service & /Careers
│   ├── site.webmanifest                   # Web application manifest metadata
│   └── assets/aistudio/                   # Public portrait photo, cropped 512x512 BV crest logo, Substack Discord 1200x800 logo, Revature & MirrorReview PDFs
├── tests/unit/
│   ├── portfolio.test.ts                  # Vitest invariants for ventures, routing, SEO & MirrorReview
│   ├── community.test.ts                  # Vitest specs for Substack RSS, Luma ICS, SSRF checks & empty states
│   ├── memberVault.test.ts                # Vitest specs for 16+ Member Gate, ID.me crypto & 6-Venture API Control Center
│   ├── syncHub.test.ts                    # Vitest specs for GoldenSource SYNC Hub, Master Prompt compiler & AidBase API
│   └── visualizations.test.ts             # Vitest specs for Canvas bounds, D3 constellation & radar axes
└── src/
    ├── assets/images/                     # Generated visual branding assets (1200x800 Discord/Substack banner)
    ├── main.tsx                           # React client entry point
    ├── config.ts                          # Centralized STATIC_CONFIG limits and runtime constants
    ├── App.tsx                            # Master SPA route controller, portfolio shell & Member Gate modal mount
    ├── index.css                          # Global Bento styling, text scaling & downward flow canvas
    ├── syncHubTypes.ts                    # Extracted TypeScript interfaces for GoldenSource SYNC Hub & AidBase
    ├── types.ts                           # Master TypeScript interfaces for profile, ventures, Community & Member Gate
    ├── data/
    │   ├── mockData.ts                    # Profile datasets, ventures, competencies & metrics
    │   ├── founder_ventures.json          # Barnes Ventures 3-branch definitions, routes & URLs
    │   ├── mirrorReviewData.ts            # MirrorReview 2026 B2B deal, drafting phases, quotes & PDF registry
    │   ├── mirrorReviewTexts.ts           # MirrorReview text-only drafts & final manuscript archive
    │   ├── legalData.ts                   # Structured Privacy Policy & Terms of Service chapters and GDPR/SOC 2 matrix
    │   └── careersData.ts                 # Demo Careers, Collaborations, Affiliates & 6-venture role preview data
    ├── components/
    │   ├── SiteHeader.tsx                 # Sticky navigation (8 sections), Member Gate modal trigger & sensory prefs
    │   ├── SiteFooter.tsx                 # Venture route directory separated into Company & Legal vs. Socials & Contact
    │   ├── ProfileHeroCard.tsx            # Centerpiece profile card with #astronight-profile-card
    │   ├── MirrorReviewLandingSection.tsx # Dedicated MirrorReview 2026 landing spotlight
    │   ├── MirrorReviewPage.tsx           # Dedicated /mirror-review B2B deal, drafting, proof & release hub
    │   ├── MirrorReviewDocSelector.tsx    # Separated Final Cover Draft, Revision 1 & Draft Archive tabs
    │   ├── MirrorReviewPdfViewer.tsx      # Resizable Fit-to-Height PDF proof viewer & zoom/height controls
    │   ├── MirrorReviewTextArchive.tsx    # Text-only MirrorReview draft/final output reader & downloader
    │   ├── MirrorReviewPublishedSection.tsx # Final Published Magazine Copy (Coming Soon / Live) callout
    │   ├── VenturesSection.tsx            # Barnes Ventures 3-branch showcase & external links
    │   ├── VentureDetailPage.tsx          # Dedicated /<VentureSlug> monograph & launch pages
    │   ├── VentureLineagePanel.tsx        # Original ODEN vs. ODEN Nexus derivative attribution panel
    │   ├── ExperienceTimeline.tsx         # Work history, Citi 99.98% uptime & leadership
    │   ├── CompetenciesMatrix.tsx         # SRE, DevOps, FinTech & cloud matrix
    │   ├── NeurodiversitySection.tsx        # Cognitive superpower & PDF/DOCX accessibility prefs
    │   ├── CommunitySection.tsx           # Home Community Hub coordinating Substack RSS & Luma live events
    │   ├── MemberControlModal.tsx         # Base-page nav modal housing Member Gate, Venture API & GoldenSource SYNC Hub
    │   ├── MemberGateTab.tsx              # Public Google Sign-In + 16+ ID.me verification & portable token exporter
    │   ├── VentureApiControlTab.tsx       # Chris-only 6-Venture API key manager, live tester & audit log table
    │   ├── GoldenSourceSyncTab.tsx        # Chris-only AidBase status bridge, 7+ venture roster & SYNC Hub orchestrator
    │   ├── SyncPromptAndRelayPanels.tsx   # Scoped Master Sync Prompt builder & Inter-Venture Q&A Follow-Up Relay
    │   ├── SubstackPanel.tsx              # Substack inline subscribe embed & live RSS essay cards
    │   ├── LumaEventsPanel.tsx            # Luma event cards, inline checkout RSVP trigger & empty states
    │   ├── ConsultingSection.tsx          # Advisory services, uplink canvas & reactive inquiry mesh form
    │   ├── SectionDynamicCanvas.tsx       # Bounded Canvas presets (editorial, telemetry, uplink & inquiry)
    │   ├── VenturesConstellationBg.tsx    # D3 force-directed systems constellation backdrop for ventures
    │   ├── CompetenciesRadarViz.tsx       # Interactive D3 radial capability calibration chart
    │   ├── PageBackgroundFlow.tsx         # Vertical architectural spine & downward flow backdrop
    │   ├── BackToTopButton.tsx            # Accessible floating return-to-top button past Overview
    │   ├── ConsentBanner.tsx              # Non-blocking 2-tier privacy consent prompt with legal doc links
    │   ├── PrivacyPreferencesModal.tsx    # WCAG AA modal for Essential vs. Analytics consent
    │   ├── LegalDocumentsPage.tsx         # Public /Privacy-Policy & /Terms-of-Service editorial pages
    │   ├── LegalPrivacyControls.tsx       # Interactive GDPR Consent, JSON Export & Account Deletion controls
    │   └── CareersDemoPage.tsx            # Demo /Careers portal for collaborations, affiliates & venture sub-positions
    └── utils/
        ├── analytics.ts                   # Consent-gated GA4 (G-N0QKPX8G9P) & Vemetric (A04avu3zuNVrKvWs) tracking
        ├── community.ts                   # Client Community date helpers, URL validation & Luma script loader
        ├── consent.ts                     # Bounded 2-tier privacy preference persistence & parser
        ├── firebase.ts                    # Firebase Firestore/Analytics initialization & error handling
        ├── funnels.ts                     # Community UTM attribution & section/venture funnel observer
        ├── memberVault.ts                 # Member Gate origin checks, opt-in sanitization & Firestore passport CRUD
        ├── syncHubClient.ts               # Verified admin API client & Firestore persistence for SYNC Hub targets & relays
        ├── ventureApiClient.ts            # Verified admin gating, curl generator & Firestore Venture API sync
        ├── routing.ts                     # Deterministic History API route resolver & normalizer
        ├── scroll.ts                      # Bounded scroll visibility & progress invariants
        ├── seo.ts                         # Route-aware title, description, OG & canonical updater
        └── visualizations.ts              # Deterministic D3 constellation, radar & Canvas coordinate helpers
```
