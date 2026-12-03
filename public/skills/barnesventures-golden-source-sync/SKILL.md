---
name: "barnesventures-golden-source-sync"
description: |
  BarnesVentures GoldenSource SYNC Protocol & MCP Skillset for downstream ventures
  (RapportVerse, Ascend ATS, MiniBarnMaster, LifeCreatesArt, Mentra Collective, ODEN Nexus,
  and future applications).

  Use this skill when developing or syncing any downstream BarnesVentures application:
  - Reading the BarnesVentures GoldenSource manifest (branding, assets, copy, attributions)
  - Enforcing the 16+ ID.me API gate check (`POST /api/ventures/confirm-member`)
  - Wiring AidBase feedback forms (`ticketFormID` embeds & webhook telemetry)
  - Synchronizing public readable legal & careers backlinks (`/Privacy-Policy`, `/Terms-of-Service`, `/Careers`)
  - Running the Inter-Venture Q&A and prompt relay (`/api/ventures/sync-manifest`, `/api/ventures/sync-relay`)
---

# BarnesVentures GoldenSource SYNC Protocol & Unified Directive

This document merges the BarnesVentures core engineering rules (`AGENTS.md`), Gemini API standards (`GEMINI.md`), and the **GoldenSource SYNC Protocol** into a single unified skill package for all 7+ downstream development environments (RapportVerse, Ascend ATS, MiniBarnMaster, LifeCreatesArt, Mentra Collective, ODEN Nexus, and future ventures).

---

## 1. Core Principles & Governance Invariants
1. **GoldenSource Authority**: BarnesVentures (`https://barnesventures.site`) is the authoritative source for founder identity (Christopher Barnes / AstroNight), verified metrics (ex-Citi EQD 99.98% uptime, $2.5M+/day), ODEN/RedLotus & NorthWestSheds attributions, color tokens, and legal/careers backlinks.
2. **Never Overwrite Domain Logic**: Downstream ventures keep their specific product features; synchronize shared branding, copy, 16+ verification contracts, AidBase form embeddings, and legal backlinks.
3. **16+ Member Gate Contract**:
   - Endpoint: `POST https://barnesventures.site/api/ventures/confirm-member` (Dev: `https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app/api/ventures/confirm-member`)
   - Header: `x-venture-api-key: <YOUR_VENTURE_API_KEY>`
   - Payload: `{"token": "<MEMBER_PORTABLE_16_PLUS_TOKEN>"}`
   - Verdict: Grant 16+ access ONLY when HTTP `200` AND `response.confirmed === true && response.minimumAge >= 16`. Never store raw PII or government IDs.
4. **AidBase Unified Feedback Integration**:
   - Keep `AIDBASE_API_KEY` strictly on the BarnesVentures server. Downstream frontends use only the public `ticketFormID` via AidBase web components (`<ab-create-ticket ticketFormID="..." referenceID="bv-<slug>">`) or Hosted Portal URLs (`https://hosted.aidbase.ai/tickets/<ticketFormID>?referenceID=bv-<slug>`).
5. **Public Readable Backlinks**: Downstream applications must expose Terms of Service, Privacy Policy, and Careers links pointing to `https://barnesventures.site/Privacy-Policy`, `/Terms-of-Service`, and `/Careers`.

---

## 2. Safety-Critical Architecture (NASA JPL "Power of 10")
All code generated across the BarnesVentures ecosystem must adhere strictly to:
1. **Simple Control Flow**: Linear async/await pipelines, zero recursion.
2. **Fixed Loop Bounds**: Hard upper bounds on all loops and pagination.
3. **Deterministic Memory**: Guaranteed cleanup in `useEffect` / `onDestroy`.
4. **Compact Functions**: Under ~60 lines per function.
5. **High Assertion Density**: Strict input/output validation.
6. **Minimal Scope**: Declare variables at point of use.
7. **Strict Parameter Checks**: No unchecked promises or `as any` escapes.
8. **No Magic Values**: Centralize constants in `src/config.ts`.
9. **Restricted Indirection**: Maximum 2 levels of abstraction.
10. **Zero-Warning & Zero-Error**: Clean `tsc --noEmit` and `npm run lint`.

---

## 3. WCAG 2.1 / 2.2 AA Accessibility & Dyslexia Invariants
- **Contrast Ratios**: Minimum 4.5:1 for body text, 3:1 for large text/controls.
- **Never Color-Only**: Pair hue with icons, numbers, or explicit text.
- **Keyboard Navigation**: 100% of interactive controls operable via `Tab`, `Enter`, `Space`, `Escape`.
- **Reading Theme**: Soft green (`#E2F0D9`) + Georgia serif reserved strictly for downloadable PDF & DOCX documents.

---

## 4. MCP Tool & API Integration Guide
When configured with an MCP client (Cursor, Claude Code, VS Code MCP), agents can query the GoldenSource hub directly:
- **`GET /api/ventures/sync-manifest`**: Fetch current design tokens, copy packs, venture registry, and gate contracts using header `x-venture-api-key: <key>`.
- **`GET /api/ventures/sync-relay`**: Inspect active Q&A threads and synchronization feedback.
- **`POST /api/ventures/sync-relay`**: Submit questions or `SYNC RETURN PACKET` blocks back to the BarnesVentures GoldenSource Relay.
- **AidBase Webhook Receiver**: `POST /api/aidbase/webhook` (secured with `x-aidbase-webhook-secret` or Bearer token).
