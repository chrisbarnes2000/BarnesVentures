# BarnesVentures Directory Structure

```
/
├── server.ts                              # Express server with Vite middleware & portfolio API
├── package.json                           # Package metadata & scripts (barnesventures v2.3.0)
├── metadata.json                          # AI Studio applet configuration & permissions
├── index.html                             # HTML entry point with favicon & synchronized SEO meta tags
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
│   └── INDEX_MARKETING.md                 # Social broadcast, LinkedIn copy & marketing playbook
├── public/assets/aistudio/                # Public MirrorReview editorial cover & feature PDFs
├── tests/unit/
│   └── portfolio.test.ts                  # Vitest invariants for ventures, routing & MirrorReview
└── src/
    ├── main.tsx                           # React client entry point
    ├── App.tsx                            # Master SPA route controller & portfolio shell
    ├── index.css                          # Global Bento styling, text scaling & downward flow canvas
    ├── types.ts                           # TypeScript interfaces for profile, ventures & MirrorReview
    ├── data/
    │   ├── mockData.ts                    # Profile datasets, ventures, competencies & metrics
    │   ├── founder_ventures.json          # Barnes Ventures 3-branch definitions, routes & URLs
    │   └── mirrorReviewData.ts            # MirrorReview 2026 editorial copy, quotes & PDF registry
    ├── components/
    │   ├── SiteHeader.tsx                 # Sticky navigation, scrollspy & sensory preferences
    │   ├── SiteFooter.tsx                 # Venture route directory & MirrorReview backlink footer
    │   ├── ProfileHeroCard.tsx            # Centerpiece profile card with #astronight-profile-card
    │   ├── MirrorReviewLandingSection.tsx # Dedicated MirrorReview 2026 landing spotlight
    │   ├── MirrorReviewPage.tsx           # Dedicated /mirror-review editorial hub & PDF previewer
    │   ├── VenturesSection.tsx            # Barnes Ventures 3-branch showcase & external links
    │   ├── VentureDetailPage.tsx          # Dedicated /<VentureSlug> monograph & launch pages
    │   ├── ExperienceTimeline.tsx         # Work history, Citi 99.98% uptime & leadership
    │   ├── CompetenciesMatrix.tsx         # SRE, DevOps, FinTech & cloud matrix
    │   ├── NeurodiversitySection.tsx        # Cognitive superpower & PDF/DOCX accessibility prefs
    │   ├── ConsultingSection.tsx          # Advisory services & Firestore inquiry form
    │   ├── PageBackgroundFlow.tsx         # Vertical architectural spine & downward flow backdrop
    │   └── BackToTopButton.tsx            # Accessible floating return-to-top button past Overview
    └── utils/
        ├── firebase.ts                    # Firebase Firestore initialization & error handling
        ├── routing.ts                     # Deterministic History API route resolver & normalizer
        └── scroll.ts                      # Bounded scroll visibility & progress invariants
```
