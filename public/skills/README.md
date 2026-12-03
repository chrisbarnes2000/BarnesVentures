# BarnesVentures GoldenSource SYNC Protocol & MCP Server Kit

Welcome to the **BarnesVentures GoldenSource SYNC Kit**. This package provides downloadable AI skillsets and Model Context Protocol (MCP) configuration files so your 7+ downstream development environments (RapportVerse, Ascend ATS, MiniBarnMaster, LifeCreatesArt, Mentra Collective, ODEN Nexus, and upcoming ventures) can synchronize seamlessly with BarnesVentures (`https://barnesventures.site`).

---

## 📦 What's Included

1. **AI Skillset (`/public/skills/barnesventures-golden-source-sync/SKILL.md`)**:
   - Designed for Gemini CLI, AI Studio, Antigravity, Cursor, and Claude Code.
   - Enforces core governance invariants (GoldenSource authority, 16+ ID.me confirmation API contracts, AidBase form embeddings, and public readable legal/careers backlinks).
2. **MCP Configuration (`/public/mcp.json`)**:
   - Model Context Protocol server configuration for Cursor, Claude Code, and VS Code MCP.
   - Exposes live endpoints for manifest retrieval, Q&A prompt relays, and AidBase feedback synchronization.

---

## 🚀 Quick Setup Instructions

### For Cursor / Claude Code / VS Code MCP:
1. Copy or link `/public/mcp.json` into your downstream venture root directory as `mcp.json` (or merge into your IDE configuration).
2. Set your `VENTURE_API_KEY` in your environment secrets.
3. Your AI agent can now query `GET /api/ventures/sync-manifest` and submit `POST /api/ventures/sync-relay` return packets directly.

### For AI Studio & Gemini CLI:
1. Point your agent or workspace to `/public/skills/barnesventures-golden-source-sync/SKILL.md`.
2. Instruct the agent to read the skill instructions before syncing branding, copy, 16+ gate checks, or AidBase feedback forms.
