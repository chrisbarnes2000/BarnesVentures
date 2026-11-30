# Interaction & Support Guidelines

This document outlines engineering guidelines, accessibility invariants, and human-to-human contact channels for the **BarnesVentures** (`BarnesVentures.site`) portfolio and founder ventures ecosystem.

## 🤖 AI-Human Collaboration Guidelines

To maximize engineering clarity and maintain codebase health, all AI agents and human contributors MUST adhere to the following rules:

1. **Keep App.tsx & Components Modular**:
   - Keep component files under `500` lines and helper functions under `60` lines (NASA JPL Power of 10 rules).
   - Store static datasets and structured copy in `/src/data/`.
   - Place deterministic helpers (`routing.ts`, `scroll.ts`, `seo.ts`, `analytics.ts`, `firebase.ts`) in `/src/utils/`.
   - Extract dedicated views and sub-panels cleanly into `/src/components/`.

2. **Dyslexia, Dyscalculia & WCAG 2.1/2.2 AA Accessibility Invariants**:
   - Use scannable headings, structured tables, and concise bulleted lists instead of monolithic walls of text.
   - Maintain high-contrast dark-slate Bento styling (`>= 4.5:1`), `44px` minimum touch targets, visible keyboard focus rings, and support the `+10%` header text-size scaling control (`text-size-large`).
   - Document Christopher's `#E2F0D9` soft-green background + Georgia serif preference strictly as PDF and DOCX document formatting preferences.

3. **Real Database Persistence &Attribution Integrity**:
   - Consulting inquiries (`vetted_requests`) MUST persist to Google Cloud Firestore bound to the provisioned `firestoreDatabaseId` via `handleFirestoreError` in `/src/utils/firebase.ts`.
   - Always preserve formal attribution to **Kayla Glass (`RedLotus`)** for the original **ODEN** framework (`https://odensystem.com`, `https://unverifiableonline.com`) and keep private MirrorReview agreements/invoices excluded from public assets.

---

## 👥 Human-to-Human Support Directory

For SRE/DevOps consulting, recruitment inquiries, engineering mentorship, or Barnes Ventures collaboration, contact **Christopher (Chris) Barnes** directly:

- **E-mail**: [Chris.Barnes.2000@me.com](mailto:Chris.Barnes.2000@me.com)
- **Phone**: +1 (253) 224-1952
- **LinkedIn**: [linkedin.com/in/ChrisBarnes2000](https://www.linkedin.com/in/ChrisBarnes2000)
- **GitHub**: [github.com/ChrisBarnes2000](https://github.com/ChrisBarnes2000)
- **Revature Profile**: [app.revature.com/profile/ChrisBarnes](https://app.revature.com/profile/ChrisBarnes)

### Mentorship & Community Leadership
Chris actively serves as a **Revature Client & Alumni Ambassador** and **FIRST Robotics Mentor**. Alumni, students, and builders seeking guidance on site reliability, DevOps pipelines, or neurodiversity in engineering are welcome to reach out anytime.
