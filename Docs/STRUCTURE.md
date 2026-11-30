# BarnesVentures Directory Structure

```
/
├── server.ts                              # Express server with Vite middleware & portfolio/community APIs
├── server/
│   ├── community.ts                       # Substack/Luma TTL cache & upstream fetch orchestrator
│   └── communityParsers.ts                # SSRF host allowlist, handle sanitization, RSS XML & ICS parsers
├── package.json                           # Package metadata, SEO keywords & scripts (barnesventures v2.4.8)
├── .env.example                           # Environment variable template (Gemini, Substack & Luma handles)
├── metadata.json                          # AI Studio applet configuration & permissions
├── index.html                             # HTML entry with SEO/OG/Twitter/JSON-LD, manifest, GA4 & Vemetric
├── README.md                              # Root portfolio overview, venture taxonomy & developer setup guide
├── SUPPORT.md                             # Contributor & human support guidelines for BarnesVentures
├── firestore.rules                        # Cloud Firestore security rules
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
│   ├── sitemap.xml                        # Canonical route index for home, MirrorReview & 6 ventures
│   ├── site.webmanifest                   # Web application manifest metadata
│   └── assets/aistudio/                   # Public portrait photo, Revature & MirrorReview editorial PDFs
├── tests/unit/
│   ├── portfolio.test.ts                  # Vitest invariants for ventures, routing, SEO & MirrorReview
│   └── community.test.ts                  # Vitest specs for Substack RSS, Luma ICS, SSRF checks & empty states
└── src/
    ├── main.tsx                           # React client entry point
    ├── config.ts                          # Centralized STATIC_CONFIG limits and runtime constants
    ├── App.tsx                            # Master SPA route controller & portfolio shell
    ├── index.css                          # Global Bento styling, text scaling & downward flow canvas
    ├── types.ts                           # TypeScript interfaces for profile, ventures, MirrorReview & Community
    ├── data/
    │   ├── mockData.ts                    # Profile datasets, ventures, competencies & metrics
    │   ├── founder_ventures.json          # Barnes Ventures 3-branch definitions, routes & URLs
    │   ├── mirrorReviewData.ts            # MirrorReview 2026 B2B deal, drafting phases, quotes & PDF registry
    │   └── mirrorReviewTexts.ts           # MirrorReview text-only drafts & final manuscript archive
    ├── components/
    │   ├── SiteHeader.tsx                 # Sticky navigation (8 sections), scrollspy & sensory preferences
    │   ├── SiteFooter.tsx                 # Venture route directory, privacy preferences & MirrorReview footer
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
    │   ├── CommunitySection.tsx           # Home Community Hub coordinating Substack & Luma bento columns
    │   ├── SubstackPanel.tsx              # Substack inline subscribe embed & live RSS essay cards
    │   ├── LumaEventsPanel.tsx            # Luma event cards, inline checkout RSVP trigger & empty states
    │   ├── ConsultingSection.tsx          # Advisory services & Firestore inquiry form
    │   ├── PageBackgroundFlow.tsx         # Vertical architectural spine & downward flow backdrop
    │   ├── BackToTopButton.tsx            # Accessible floating return-to-top button past Overview
    │   ├── ConsentBanner.tsx              # Non-blocking 2-tier privacy consent prompt
    │   └── PrivacyPreferencesModal.tsx    # WCAG AA modal for Essential vs. Analytics consent
    └── utils/
        ├── analytics.ts                   # Consent-gated GA4 (G-N0QKPX8G9P) & Vemetric (A04avu3zuNVrKvWs) tracking
        ├── community.ts                   # Client Community date helpers, URL validation & Luma script loader
        ├── consent.ts                     # Bounded 2-tier privacy preference persistence & parser
        ├── firebase.ts                    # Firebase Firestore/Analytics initialization & error handling
        ├── funnels.ts                     # Community UTM attribution & section/venture funnel observer
        ├── routing.ts                     # Deterministic History API route resolver & normalizer
        ├── scroll.ts                      # Bounded scroll visibility & progress invariants
        └── seo.ts                         # Route-aware title, description, OG & canonical updater
```
