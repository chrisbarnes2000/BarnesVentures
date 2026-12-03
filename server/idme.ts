import type { Request, Response } from 'express';
import { STATIC_CONFIG } from '../src/config';
import type { IdMeConfigStatus, IdMeEnvironment, IdMeSignedAssertion } from '../src/types';
import {
  createOAuthStateToken,
  createPkcePair,
  evaluateAge16Plus,
  getIdMeBaseOrigin,
  hashIdMeSubject,
  type IdMeClaimsInput,
  isValidIdMeProviderUrl,
  resolveAppOrigin,
  resolveIdMeEnvironment,
  sanitizeEnvCredential,
  signVerificationAssertion,
  verifyVerificationAssertion
} from './idmeCrypto';

interface PendingOAuthFlow {
  codeVerifier: string;
  environment: IdMeEnvironment;
  policyHandle: string;
  redirectUri: string;
  createdAtMs: number;
}

const pendingFlows = new Map<string, PendingOAuthFlow>();

function purgeExpiredFlows(nowMs: number = Date.now()): void {
  let processed = 0;
  for (const [key, entry] of pendingFlows.entries()) {
    if (processed >= STATIC_CONFIG.MEMBER_VAULT.MAX_PENDING_OAUTH_STATES) {
      break;
    }
    processed += 1;
    if (nowMs - entry.createdAtMs > STATIC_CONFIG.MEMBER_VAULT.OAUTH_STATE_TTL_MS) {
      pendingFlows.delete(key);
    }
  }
  while (pendingFlows.size >= STATIC_CONFIG.MEMBER_VAULT.MAX_PENDING_OAUTH_STATES) {
    const oldestKey = pendingFlows.keys().next().value;
    if (!oldestKey) {
      break;
    }
    pendingFlows.delete(oldestKey);
  }
}

function getIdMeCredentials() {
  const environment = resolveIdMeEnvironment(process.env.IDME_ENVIRONMENT);
  const clientId = sanitizeEnvCredential(process.env.IDME_CLIENT_ID);
  const clientSecret = sanitizeEnvCredential(process.env.IDME_CLIENT_SECRET);
  const policyHandle = sanitizeEnvCredential(process.env.IDME_POLICY_HANDLE) || 'openid';
  const scope = sanitizeEnvCredential(process.env.IDME_SCOPE) || 'openid';
  const configured = Boolean(clientId && clientSecret);
  const appOrigin = resolveAppOrigin(process.env.APP_URL);
  const callbackPath = STATIC_CONFIG.MEMBER_VAULT.IDME_CALLBACK_PATH;

  return {
    environment,
    clientId,
    clientSecret,
    policyHandle,
    scope,
    configured,
    redirectUri: `${appOrigin}${callbackPath}`,
    devCallbackUrl: `${STATIC_CONFIG.MEMBER_VAULT.DEV_ORIGIN}${callbackPath}`,
    sharedCallbackUrl: `${STATIC_CONFIG.MEMBER_VAULT.SHARED_ORIGIN}${callbackPath}`
  };
}

export function getIdMeConfigStatus(): IdMeConfigStatus {
  const creds = getIdMeCredentials();
  return {
    configured: creds.configured,
    environment: creds.environment,
    policyHandle: creds.policyHandle,
    scope: creds.scope,
    redirectUri: creds.redirectUri,
    devCallbackUrl: creds.devCallbackUrl,
    sharedCallbackUrl: creds.sharedCallbackUrl,
    minimumAge: STATIC_CONFIG.MEMBER_VAULT.MIN_AGE_YEARS
  };
}

function serializeForHtmlScript(payload: unknown): string {
  return JSON.stringify(payload)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function renderCallbackBridgeHtml(
  messagePayload: { type: 'IDME_AUTH_SUCCESS'; assertion: IdMeSignedAssertion } | { type: 'IDME_AUTH_ERROR'; error: string },
  headline: string,
  detail: string
): string {
  const serialized = serializeForHtmlScript(messagePayload);
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>BarnesVentures · ID.me Verification</title>
    <style>
      body { font-family: system-ui, sans-serif; background: #0b1528; color: #f8fafc; margin: 0; padding: 2rem; display: grid; place-items: center; min-height: 100vh; }
      .card { max-width: 440px; border: 1px solid #334155; border-radius: 14px; background: #1e293b; padding: 1.5rem; }
      h1 { font-size: 1.1rem; margin: 0 0 0.5rem; color: #38bdf8; }
      p { font-size: 0.9rem; color: #cbd5e1; line-height: 1.5; margin: 0; }
    </style>
  </head>
  <body>
    <main class="card">
      <h1>${headline}</h1>
      <p>${detail}</p>
    </main>
    <script>
      (function () {
        var payload = ${serialized};
        if (window.opener && typeof window.opener.postMessage === 'function') {
          window.opener.postMessage(payload, '*');
          window.close();
        }
      })();
    </script>
  </body>
</html>`;
}

export function handleGetIdMeStatus(_req: Request, res: Response): void {
  res.json(getIdMeConfigStatus());
}

export function handleGetIdMeAuthUrl(_req: Request, res: Response): void {
  const creds = getIdMeCredentials();
  if (!creds.configured) {
    res.status(503).json({
      error: 'ID.me credentials are not configured on this environment.',
      status: getIdMeConfigStatus()
    });
    return;
  }

  purgeExpiredFlows();
  const state = createOAuthStateToken();
  const { codeVerifier, codeChallenge } = createPkcePair();

  pendingFlows.set(state, {
    codeVerifier,
    environment: creds.environment,
    policyHandle: creds.policyHandle,
    redirectUri: creds.redirectUri,
    createdAtMs: Date.now()
  });

  const baseOrigin = getIdMeBaseOrigin(creds.environment);
  const authorizeEndpoint = `${baseOrigin}/oauth/authorize`;
  if (!isValidIdMeProviderUrl(authorizeEndpoint)) {
    res.status(500).json({ error: 'Invalid ID.me authorization host configuration.' });
    return;
  }

  const params = new URLSearchParams({
    client_id: creds.clientId,
    redirect_uri: creds.redirectUri,
    response_type: 'code',
    scope: creds.scope,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  });

  res.json({
    url: `${authorizeEndpoint}?${params.toString()}`,
    environment: creds.environment,
    redirectUri: creds.redirectUri
  });
}

async function fetchIdMeToken(
  baseOrigin: string,
  clientId: string,
  clientSecret: string,
  code: string,
  flow: PendingOAuthFlow
): Promise<string> {
  const tokenUrl = `${baseOrigin}/oauth/token`;
  if (!isValidIdMeProviderUrl(tokenUrl)) {
    throw new Error('Blocked unallowlisted ID.me token endpoint.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    STATIC_CONFIG.COMMUNITY.FETCH_TIMEOUT_MS
  );

  try {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: flow.redirectUri,
      code,
      code_verifier: flow.codeVerifier
    });

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json'
      },
      body: body.toString(),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`ID.me token exchange failed (HTTP ${response.status}).`);
    }

    const parsed = (await response.json()) as { access_token?: unknown };
    if (typeof parsed.access_token !== 'string' || !parsed.access_token.trim()) {
      throw new Error('ID.me did not issue an access token.');
    }
    return parsed.access_token.trim();
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchIdMeClaims(baseOrigin: string, accessToken: string): Promise<IdMeClaimsInput> {
  const userInfoUrl = `${baseOrigin}/api/public/v3/userinfo.json`;
  if (!isValidIdMeProviderUrl(userInfoUrl)) {
    throw new Error('Blocked unallowlisted ID.me userinfo endpoint.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    STATIC_CONFIG.COMMUNITY.FETCH_TIMEOUT_MS
  );

  try {
    const response = await fetch(userInfoUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json'
      },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`ID.me profile inspection failed (HTTP ${response.status}).`);
    }

    const raw = (await response.json()) as IdMeClaimsInput;
    return raw || {};
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function handleIdMeCallback(req: Request, res: Response): Promise<void> {
  const oauthError = typeof req.query.error === 'string' ? req.query.error : '';
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const state = typeof req.query.state === 'string' ? req.query.state : '';

  if (oauthError) {
    res
      .status(200)
      .type('html')
      .send(
        renderCallbackBridgeHtml(
          { type: 'IDME_AUTH_ERROR', error: 'ID.me verification was cancelled or declined.' },
          'Verification Cancelled',
          'You may close this window and return to BarnesVentures.'
        )
      );
    return;
  }

  purgeExpiredFlows();
  const pending = state ? pendingFlows.get(state) : undefined;
  if (state) {
    pendingFlows.delete(state);
  }

  const creds = getIdMeCredentials();
  if (!creds.configured || !pending || !code) {
    res
      .status(400)
      .type('html')
      .send(
        renderCallbackBridgeHtml(
          { type: 'IDME_AUTH_ERROR', error: 'Invalid or expired ID.me verification session.' },
          'Session Expired',
          'Please restart ID.me verification from the BarnesVentures Member Vault.'
        )
      );
    return;
  }

  try {
    const baseOrigin = getIdMeBaseOrigin(pending.environment);
    const accessToken = await fetchIdMeToken(
      baseOrigin,
      creds.clientId,
      creds.clientSecret,
      code,
      pending
    );
    const claims = await fetchIdMeClaims(baseOrigin, accessToken);
    const ageCheck = evaluateAge16Plus(claims, STATIC_CONFIG.MEMBER_VAULT.MIN_AGE_YEARS);

    if (!ageCheck.verified16Plus) {
      res
        .status(200)
        .type('html')
        .send(
          renderCallbackBridgeHtml(
            { type: 'IDME_AUTH_ERROR', error: ageCheck.reason },
            'Age 16+ Eligibility Not Met',
            'This Member Vault is reserved for trusting contributors aged 16 or older.'
          )
        );
      return;
    }

    const rawSubject =
      (typeof claims.sub === 'string' && claims.sub) ||
      (typeof claims.uuid === 'string' && claims.uuid) ||
      (typeof claims.id === 'string' && claims.id) ||
      `${pending.redirectUri}:${Date.now()}`;

    const subHash = hashIdMeSubject(rawSubject);
    const assertion = signVerificationAssertion({
      subHash,
      environment: pending.environment,
      policyHandle: pending.policyHandle
    });

    res
      .status(200)
      .type('html')
      .send(
        renderCallbackBridgeHtml(
          { type: 'IDME_AUTH_SUCCESS', assertion },
          '16+ Identity Verified',
          'Returning your verification receipt to the Member Vault. This window will close automatically.'
        )
      );
  } catch (error: unknown) {
    const safeMsg =
      error instanceof Error ? error.message.slice(0, 140) : 'ID.me verification failed.';
    res
      .status(200)
      .type('html')
      .send(
        renderCallbackBridgeHtml(
          { type: 'IDME_AUTH_ERROR', error: safeMsg },
          'Verification Could Not Complete',
          'You may close this window and retry from the BarnesVentures Member Vault.'
        )
      );
  }
}

export function handleVerifyIdMeAssertion(req: Request, res: Response): void {
  const token = typeof req.body?.token === 'string' ? req.body.token : '';
  const result = verifyVerificationAssertion(token);
  if (!result.valid || !result.payload) {
    res.status(400).json({ valid: false, reason: result.reason || 'Invalid assertion.' });
    return;
  }
  res.json({ valid: true, payload: result.payload });
}
