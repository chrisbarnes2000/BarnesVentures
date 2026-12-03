# BarnesVentures Analytics & Community Funnel Blueprint (`INDEX_ANALYTICS_FUNNELS.md`)

*Event Taxonomy, Community UTM Attribution & Step-by-Step Setup for Firebase / GA4 (`G-N0QKPX8G9P`) and Vemetric (`A04avu3zuNVrKvWs`)*

---

## 🎯 Community Attribution & UTM Tagging

Every consented telemetry event automatically includes `traffic_source`, `traffic_medium`, `traffic_campaign`, and `traffic_ref` extracted safely from URL parameters (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `ref`) or `document.referrer` (`src/utils/funnels.ts`).

Use consistent community links in **LinkedIn**, **X / Twitter**, **Discord**, **FeedHive**, and **Revature** posts to track growth over time:

| Channel | Recommended Link Template |
| :--- | :--- |
| **LinkedIn Post / Featured** | `https://barnesventures.site/?utm_source=linkedin&utm_medium=social&utm_campaign=v2_4_release` |
| **X / Twitter Thread** | `https://barnesventures.site/?utm_source=x&utm_medium=social&utm_campaign=sre_architecture` |
| **Discord Community** | `https://barnesventures.site/?utm_source=discord&utm_medium=community&utm_campaign=astronight_hub` |
| **Revature Profile / Alumni** | `https://barnesventures.site/?utm_source=revature&utm_medium=referral&utm_campaign=ambassador_profile` |
| **Mirror Review Backlink** | `https://barnesventures.site/mirror-review?utm_source=mirror_review&utm_medium=editorial&utm_campaign=cover_2026` |

---

## 📊 Recommended Funnels (Configure in Both Firebase GA4 Explore & Vemetric)

### Funnel 1: Community Visitor → Ventures Deep Dive → Live Venture Launch
Measures how effectively community traffic discovers Barnes Ventures and clicks through to live platforms.
1. `community_landing` *(Landing page arrival with source/campaign context)*
2. `funnel_ventures_viewed` *(Scrolled into `#ventures-section`)*
3. `venture_detail_click` *(Opened a dedicated `/<VentureSlug>` monograph page)* **OR** `venture_page_viewed` *(Loaded dedicated page directly)*
4. `venture_external_click` *(Clicked live app launch, `NorthWestSheds`, or `OdenSystem` link)*

*Segment breakdown property*: `venture`, `branch`, `traffic_source`

### Funnel 2: Portfolio Scroll → SRE Advisory / Consulting Lead
Measures recruiter & client progression from Overview down to Consulting inquiry submission.
1. `funnel_overview_viewed` *(Hero card `#astronight-profile-card` impression)*
2. `funnel_experience_viewed` *(Scrolled to Citi / Revature track record)*
3. `funnel_consulting_viewed` *(Reached `#consulting-section`)*
4. `consulting_track_selected` *(Selected an Advisory Track card)* **OR** `consulting_form_started` *(Focused an input in `#inquiry-form`)*
5. `consulting_inquiry_submitted` *(Successfully persisted inquiry to Cloud Firestore `vetted_requests`)*

### Funnel 3: Mirror Review 2026 Editorial Engagement
Measures reader progression from homepage spotlight to PDF proofs and text-only downloads.
1. `funnel_mirror_review_viewed` *(Homepage `#mirror-review-section` impression)*
2. `mr_landing_hub_click` *(Clicked "Read Editorial Hub")* **OR** `mr_hub_viewed` *(Loaded `/mirror-review`)*
3. `mr_select_pdf_proof` *(Switched between Cover / Revision 1 / Draft Archive PDFs)* **OR** `mr_select_text_draft`
4. `mr_open_pdf` / `mr_download_pdf` / `mr_copy_text_draft` / `mr_download_text_draft`

### Funnel 4: Revature, ODEN Lineage & Social Verification
Tracks due-diligence clicks across credentials and external ecosystems.
- `experience_resource_click` *(Filtered by `context`, `label`, `kind`: Revature profile or Portfolio/Ambassador PDFs)*
- `oden_ecosystem_click` *(Filtered by `target_label`: `Unverifiable Online`, `ODEN System`, `ODEN-AI`, `GitHub`)*
- `profile_contact_click` *(Filtered by `channel`: `linkedin`, `github`, `email`, `phone`, `youtube`, `discord`)*

### Funnel 5: Community Hub (Substack Dispatches & Luma Live Sessions)
Measures progression from Community section discovery into newsletter subscriptions and event RSVPs.
1. `funnel_community_viewed` *(Scrolled into `#community-section`)*
2. `community_substack_post_click` *(Opened a live RSS dispatch card)* **OR** `community_substack_subscribe` *(Clicked inline/direct Substack subscribe action)*
3. `community_luma_rsvp_open` *(Opened inline Luma checkout widget or calendar link with `event_id`)*

### Funnel 6: Top-Nav 16+ Member Gate & 6-Venture Confirmation API
Tracks Member Gate opens from the header navigation bar, Google authentication, ID.me 16+ verification, and confirmation token usage.
1. `member_gate_opened` *(Opened `MemberControlModal` from header navigation Quick Actions)*
2. `member_google_signin` *(Completed Google account sign-in)*
3. `idme_verification_started` *(Initiated ID.me OAuth 2.0 / OIDC verification popup)*
4. `idme_verification_completed` *(Verified 16+ eligibility and issued signed portable assertion token in Firestore)*

---

## ⚙️ Quick Setup Steps

### Google Analytics 4 / Firebase Analytics (`G-N0QKPX8G9P`)
1. Open **GA4 → Admin → Data Display → Custom definitions** and register event-scoped dimensions for `venture`, `branch`, `section_id`, `traffic_source`, `traffic_campaign`, and `target_label`.
2. Open **Explore → Funnel exploration**, add the exact event sequence from Funnels 1–3 above, and apply **Breakdown → `traffic_source`** to compare LinkedIn vs. Discord vs. Direct retention over time.

### Vemetric (`A04avu3zuNVrKvWs`)
1. Open your **Vemetric Dashboard → Funnels → New Funnel**.
2. Add the exact `trackEvent` names above (e.g., `community_landing` → `funnel_ventures_viewed` → `venture_page_viewed` → `venture_external_click`).
3. Group by **UTM Source / Referrer** or custom property (`venture`, `traffic_source`) to compare conversion velocity after each community post or FeedHive campaign.
