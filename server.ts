import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { STATIC_CONFIG } from "./src/config";
import {
  fetchCombinedCommunityFeed,
  fetchLumaFeed,
  fetchSubstackFeed
} from "./server/community";
import {
  handleGetIdMeAuthUrl,
  handleGetIdMeStatus,
  handleIdMeCallback,
  handleVerifyIdMeAssertion
} from "./server/idme";
import {
  handleAdminGetVentureState,
  handleAdminRevokeVentureKey,
  handleAdminRotateVentureKey,
  handleAdminSyncVentureClients,
  handlePostVentureConfirmMember
} from "./server/ventureApi";
import {
  getPublicHubAidBaseConfig,
  handleAdminGetAidBaseStatus,
  handlePostAidBaseWebhook
} from "./server/aidbase";
import {
  handleAdminGenerateMasterPrompt,
  handleAdminGetSyncHubState,
  handleAdminHydrateSyncHub,
  handleAdminResolveRelay,
  handleAdminUpdateRelayStatus,
  handleAdminUpsertSyncTarget,
  handleVentureGetSyncManifest,
  handleVentureGetSyncRelays,
  handleVenturePostSyncRelay
} from "./server/syncRelay";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "BarnesVentures Portfolio API",
    version: STATIC_CONFIG.APP_VERSION
  });
});

// 2. API: Get founder ventures
app.get("/api/portfolio/ventures", (req, res) => {
  try {
    const venturesPath = path.join(process.cwd(), "src", "data", "founder_ventures.json");
    if (fs.existsSync(venturesPath)) {
      const data = fs.readFileSync(venturesPath, "utf-8");
      res.json(JSON.parse(data));
    } else {
      res.status(404).json({ error: "Founder ventures file not found" });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. API: Community Substack & Luma aggregation endpoints
app.get("/api/community/substack", async (_req, res) => {
  const substack = await fetchSubstackFeed();
  res.json(substack);
});

app.get("/api/community/luma", async (_req, res) => {
  const luma = await fetchLumaFeed();
  res.json(luma);
});

app.get("/api/community/feed", async (_req, res) => {
  const payload = await fetchCombinedCommunityFeed();
  res.json(payload);
});

// 4. API & OAuth Callback: ID.me 16+ Member Verification
app.get("/api/idme/status", handleGetIdMeStatus);
app.get("/api/idme/auth-url", handleGetIdMeAuthUrl);
app.post("/api/idme/verify-assertion", handleVerifyIdMeAssertion);
app.get(["/auth/idme/callback", "/auth/idme/callback/"], (req, res) => {
  void handleIdMeCallback(req, res);
});

// 5. API: 6-Venture Member Confirmation & Admin Control Center
app.post("/api/ventures/confirm-member", handlePostVentureConfirmMember);
app.get("/api/ventures/admin/state", (req, res) => {
  void handleAdminGetVentureState(req, res);
});
app.post("/api/ventures/admin/sync", (req, res) => {
  void handleAdminSyncVentureClients(req, res);
});
app.post("/api/ventures/admin/keys/rotate", (req, res) => {
  void handleAdminRotateVentureKey(req, res);
});
app.post("/api/ventures/admin/keys/revoke", (req, res) => {
  void handleAdminRevokeVentureKey(req, res);
});

// 6. API: Public Ecosystem Backlinks & AidBase Webhook/Status
app.get("/api/public/ecosystem-links", (_req, res) => {
  const canonical = STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN;
  const aidbase = getPublicHubAidBaseConfig();
  res.json({
    hub: canonical,
    privacyPolicyUrl: `${canonical}${STATIC_CONFIG.LEGAL.PRIVACY_PATH}`,
    termsOfServiceUrl: `${canonical}${STATIC_CONFIG.LEGAL.TERMS_PATH}`,
    careersUrl: `${canonical}${STATIC_CONFIG.CAREERS.CAREERS_PATH}`,
    mirrorReviewUrl: `${canonical}/mirror-review`,
    aidbase
  });
});
app.post("/api/aidbase/webhook", handlePostAidBaseWebhook);
app.get("/api/ventures/admin/aidbase/status", (req, res) => {
  void handleAdminGetAidBaseStatus(req, res);
});

// 7. API: GoldenSource SYNC Hub (Chris-Only Admin & Key-Authenticated Downstream Venture Relay)
app.get("/api/ventures/admin/sync-hub/state", (req, res) => {
  void handleAdminGetSyncHubState(req, res);
});
app.post("/api/ventures/admin/sync-hub/sync", (req, res) => {
  void handleAdminHydrateSyncHub(req, res);
});
app.post("/api/ventures/admin/sync-hub/targets", (req, res) => {
  void handleAdminUpsertSyncTarget(req, res);
});
app.post("/api/ventures/admin/sync-hub/master-prompt", (req, res) => {
  void handleAdminGenerateMasterPrompt(req, res);
});
app.post("/api/ventures/admin/sync-hub/resolve-relay", (req, res) => {
  void handleAdminResolveRelay(req, res);
});
app.post("/api/ventures/admin/sync-hub/relays/status", (req, res) => {
  void handleAdminUpdateRelayStatus(req, res);
});

app.get("/api/ventures/sync-manifest", handleVentureGetSyncManifest);
app.get("/api/ventures/sync-relay", handleVentureGetSyncRelays);
app.post("/api/ventures/sync-relay", handleVenturePostSyncRelay);


// Vite Middleware & Routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
