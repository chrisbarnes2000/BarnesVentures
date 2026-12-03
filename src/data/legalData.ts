import { STATIC_CONFIG } from '../config';

export interface LegalChapter {
  id: string;
  number: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalComplianceRow {
  surface: string;
  lawfulBasis: string;
  soc2Control: string;
  storageLocation: string;
  retention: string;
}

export interface LegalDocumentSpec {
  id: 'privacy-policy' | 'terms-of-service';
  canonicalPath: string;
  title: string;
  subtitle: string;
  effectiveDate: string;
  scopeSummary: string;
  chapters: readonly LegalChapter[];
}

export interface EcosystemBacklinkSpec {
  id: string;
  label: string;
  path: string;
  canonicalUrl: string;
  purpose: string;
}

export const CANONICAL_ECOSYSTEM_BACKLINKS: readonly EcosystemBacklinkSpec[] = [
  {
    id: 'privacy',
    label: 'BarnesVentures Privacy Policy',
    path: STATIC_CONFIG.LEGAL.PRIVACY_PATH,
    canonicalUrl: `${STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN}${STATIC_CONFIG.LEGAL.PRIVACY_PATH}`,
    purpose: 'GoldenSource privacy baseline, Google OAuth disclosure, GDPR self-service & 16+ ID.me rules'
  },
  {
    id: 'terms',
    label: 'BarnesVentures Terms of Service',
    path: STATIC_CONFIG.LEGAL.TERMS_PATH,
    canonicalUrl: `${STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN}${STATIC_CONFIG.LEGAL.TERMS_PATH}`,
    purpose: 'GoldenSource terms, 16+ Trusting Member Pledge, and cross-venture API conduct'
  },
  {
    id: 'careers',
    label: 'BarnesVentures Careers & Affiliates',
    path: STATIC_CONFIG.CAREERS.CAREERS_PATH,
    canonicalUrl: `${STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN}${STATIC_CONFIG.CAREERS.CAREERS_PATH}`,
    purpose: 'Centralized collaborations, affiliates & future venture sub-position intake'
  }
] as const;

export const PRIVACY_COMPLIANCE_MATRIX: readonly LegalComplianceRow[] = [
  {
    surface: 'Google OAuth (Member Gate)',
    lawfulBasis: 'Contract / Explicit Sign-In',
    soc2Control: 'RS256 ID Token + Verified Email Check',
    storageLocation: 'Firebase Auth & members/{uid}',
    retention: 'Until account erasure via /Privacy-Policy'
  },
  {
    surface: 'ID.me 16+ Age Verification',
    lawfulBasis: 'Explicit Member Consent (PKCE S256)',
    soc2Control: 'Zero Raw ID Storage; HMAC Signed Token',
    storageLocation: 'Salted SHA-256 subHash in Passport',
    retention: `${STATIC_CONFIG.LEGAL.MEMBER_RETENTION_DAYS}-day token TTL; instant revoke/erase`
  },
  {
    surface: '6-Venture Confirmation API',
    lawfulBasis: 'Legitimate Security & Member Action',
    soc2Control: 'SHA-256 + timingSafeEqual API Keys',
    storageLocation: 'venture_api_clients & 100-entry ring',
    retention: 'Bounded 100-event operational audit ring'
  },
  {
    surface: 'Telemetry & Consent Preferences',
    lawfulBasis: 'Consent Mode v2 (Default Denied)',
    soc2Control: 'Client Preference Gate (Tier 1 / Tier 2)',
    storageLocation: 'LocalStorage bv_privacy_consent_v1',
    retention: 'Controlled anytime via Consent Modal'
  },
  {
    surface: 'Consulting Inquiry Intake',
    lawfulBasis: 'Pre-Contractual Request',
    soc2Control: 'Firestore Eight-Pillars Write Rules',
    storageLocation: 'Cloud Firestore vetted_requests',
    retention: 'Reviewed directly by Controller'
  },
  {
    surface: 'AidBase Feedback & Ticket Forms',
    lawfulBasis: 'User-Initiated Support Request',
    soc2Control: 'Server-Only Bearer API Key + Public Form IDs',
    storageLocation: 'AidBase Workspace (referenceID: bv-*)',
    retention: 'Retained per active support ticket lifecycle'
  }
];

export const PRIVACY_DOCUMENT: LegalDocumentSpec = {
  id: 'privacy-policy',
  canonicalPath: STATIC_CONFIG.LEGAL.PRIVACY_PATH,
  title: 'Privacy Policy',
  subtitle:
    'Transparent data handling, Google OAuth Consent disclosures, GDPR rights, SOC 2 security controls, and 16+ ID.me privacy boundaries for the BarnesVentures portfolio and Member Gate.',
  effectiveDate: STATIC_CONFIG.LEGAL.EFFECTIVE_DATE,
  scopeSummary: 'BarnesVentures.site Portfolio & 16+ Member Gate only',
  chapters: [
    {
      id: 'scope-controller',
      number: '01',
      title: 'Scope & Data Controller',
      summary:
        'Defines the exact boundary of this notice and identifies the sole controller responsible for BarnesVentures.site.',
      paragraphs: [
        `This Privacy Policy governs the BarnesVentures.site engineering portfolio, its Consulting intake form, AidBase support forms, and the 16+ Member Gate operated by ${STATIC_CONFIG.LEGAL.CONTROLLER_NAME} from ${STATIC_CONFIG.LEGAL.JURISDICTION}.`,
        'Participating downstream Barnes Ventures destinations (RapportVerse, Ascend ATS, Mentra Collective, MiniBarnMaster, LifeCreatesArt, ODEN Nexus, and upcoming releases) align with this BarnesVentures GoldenSource Privacy baseline and link publicly back to https://barnesventures.site/Privacy-Policy alongside any product-specific data addenda.'
      ],
      bullets: [
        `Controller: ${STATIC_CONFIG.LEGAL.CONTROLLER_NAME}`,
        `Privacy Contact: ${STATIC_CONFIG.LEGAL.CONTROLLER_EMAIL}`,
        `Jurisdiction: ${STATIC_CONFIG.LEGAL.JURISDICTION}`,
        `Canonical Public URL: ${STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN}${STATIC_CONFIG.LEGAL.PRIVACY_PATH}`
      ]
    },
    {
      id: 'google-oauth-disclosure',
      number: '02',
      title: 'Google OAuth Consent & Limited Use',
      summary:
        'Explains every Google user datum requested during Member Gate sign-in and prohibits unauthorized secondary use.',
      paragraphs: [
        'When you choose Sign in with Google inside the 16+ Member Gate or GDPR Self-Service Controls, BarnesVentures requests only standard identity scopes (openid, email, and basic profile display name) through Firebase Authentication.',
        'BarnesVentures uses Google user data solely to establish your owner-isolated Firestore passport, verify email ownership prior to 16+ checks, verify Chris-only admin endpoints, and re-authenticate account deletion requests. We never sell Google user data, serve third-party ads, or train external AI models on your account profile.'
      ],
      bullets: [
        'Requested Scopes: openid, verified email address, and display name.',
        'No Gmail, Drive, Calendar, Contacts, or Workspace file scopes are requested.',
        'Google Sign-In tokens are validated server-side via Google X.509 RSA-SHA256 certificates for admin controls.'
      ]
    },
    {
      id: 'gdpr-rights',
      number: '03',
      title: 'GDPR Lawful Bases & User Rights (Art. 15–22)',
      summary:
        'Documents our lawful processing bases and provides immediate self-service export, consent, and erasure tools below.',
      paragraphs: [
        'Visitors in the EEA, UK, Switzerland, and comparable jurisdictions have full transparency and control over personal data processed by BarnesVentures.site. Analytics storage remains denied by default under Google Consent Mode v2 until you actively opt in.',
        'You may exercise your rights at any moment without emailing support by using the GDPR Self-Service Controls at the bottom of this page, or by writing directly to Chris.Barnes.2000@me.com.'
      ],
      bullets: [
        'Right of Access & Portability (Art. 15 & 20): Download a structured JSON copy of your consent state, Google profile summary, and Member Gate passport.',
        'Right to Erasure (Art. 17): Permanently delete your Firestore member documents and Firebase Authentication account in one action.',
        'Right to Withdraw Consent (Art. 7): Toggle Tier 2 analytics off anytime via the Consent Preferences modal.'
      ]
    },
    {
      id: 'soc2-controls',
      number: '04',
      title: 'SOC 2 Security, Confidentiality & Audit Controls',
      summary:
        'Details technical safeguards aligned with SOC 2 Trust Services Criteria across authentication, API keys, and persistence.',
      paragraphs: [
        'BarnesVentures applies defense-in-depth engineering controls inspired by SOC 2 Security, Availability, and Confidentiality principles across client and Express API boundaries.',
        'Access to sensitive operations is gated by verifiable identity assertions, constant-time cryptographic comparisons, strict host allowlists, and non-bypassable database security rules.'
      ],
      bullets: [
        'Per-Venture API Keys: Generated with 256-bit randomness, stored only as SHA-256 digests, and verified via crypto.timingSafeEqual.',
        'Firestore Eight-Pillars Rules: Restricts members/{uid}/private/passport strictly to docId == "passport" and verified account owners or admin.',
        'SSRF & Origin Protection: Outbound provider requests and popup postMessage bridges enforce explicit HTTPS host allowlists.',
        'Bounded Operational Logging: Venture confirmation audit logs store masked subject references (ID-XXXXXXXXXX) without raw emails or PII.'
      ]
    },
    {
      id: 'idme-16-plus',
      number: '05',
      title: '16+ ID.me Rules & Zero Raw PII Storage',
      summary:
        'Explains how minimum age 16+ verification works without retaining government IDs or exact birthdates.',
      paragraphs: [
        'While ID.me Developer Portal credentials are pending or set to placeholder values such as "n/a", live ID.me verification remains cleanly disabled and no identity payloads are transmitted.',
        `Once enabled, ID.me OAuth uses PKCE S256 strictly against official ID.me hosts (api.idmelabs.com or api.id.me). The server verifies the 16+ age threshold in memory, discards your raw birthdate and OAuth token immediately, and issues an HMAC-SHA256 confirmation receipt valid for ${STATIC_CONFIG.LEGAL.MEMBER_RETENTION_DAYS} days.`
      ],
      bullets: [
        'Stored Passport Fields: Salted SHA-256 subject hash, boolean verification status, policy handle, and signed confirmation token.',
        'Never Stored: Government ID scans, passport numbers, SSNs, home addresses, or exact birthdates.',
        'Revocation: You can revoke an active receipt inside the Member Gate modal or erase your entire record below.'
      ]
    },
    {
      id: 'subprocessors-telemetry',
      number: '06',
      title: 'Sub-Processors & Optional Analytics',
      summary:
        'Lists infrastructure providers supporting hosting, database storage, optional analytics, and public community feeds.',
      paragraphs: [
        'Essential site infrastructure uses Google Cloud / Firebase (Authentication & Cloud Firestore), Express server routes for public Substack RSS and Luma ICS calendar caching, and AidBase (api.aidbase.ai / hosted.aidbase.ai) when feedback or support ticket forms are submitted.',
        'Optional analytics (Google Analytics G-N0QKPX8G9P and Vemetric A04avu3zuNVrKvWs) activate only when Tier 2 consent is explicitly granted. Ad personalization and cross-site ad storage remain permanently disabled.'
      ]
    },
    {
      id: 'privacy-contact',
      number: '07',
      title: 'Contact & Policy Updates',
      summary:
        'Provides direct escalation to the Data Controller and explains revision tracking.',
      paragraphs: [
        `For privacy questions, security disclosures, or formal GDPR requests, email ${STATIC_CONFIG.LEGAL.CONTROLLER_EMAIL}. Material updates revise the Effective Date displayed in the sidebar and update our public changelog.`,
        'You can also review your interactive GDPR preferences, export your record, or delete your Member Gate account directly in the control panel immediately below.'
      ]
    }
  ]
};

export const TERMS_DOCUMENT: LegalDocumentSpec = {
  id: 'terms-of-service',
  canonicalPath: STATIC_CONFIG.LEGAL.TERMS_PATH,
  title: 'Terms of Service',
  subtitle:
    'Rules governing access to the BarnesVentures.site portfolio, Consulting inquiry intake, and the 16+ Member Gate powered by Google OAuth and ID.me.',
  effectiveDate: STATIC_CONFIG.LEGAL.EFFECTIVE_DATE,
  scopeSummary: 'BarnesVentures.site Portfolio & 16+ Member Gate only',
  chapters: [
    {
      id: 'terms-scope',
      number: '01',
      title: 'Acceptance & Scope',
      summary:
        'Establishes binding terms for browsing BarnesVentures.site and interacting with the 16+ Member Gate.',
      paragraphs: [
        `By accessing BarnesVentures.site, submitting a Consulting or AidBase support inquiry, or signing into the 16+ Member Gate, you agree to these Terms of Service published by ${STATIC_CONFIG.LEGAL.CONTROLLER_NAME}.`,
        'These Terms establish the GoldenSource legal baseline for BarnesVentures.site and its cross-venture 16+ confirmation portal. Participating downstream Barnes Ventures applications point back publicly to https://barnesventures.site/Terms-of-Service and apply these baseline terms alongside any venture-specific product rules.'
      ]
    },
    {
      id: 'eligibility-pledge',
      number: '02',
      title: '16+ Eligibility & Trusting Member Pledge',
      summary:
        'Defines minimum age requirements and community conduct expectations across the Member Gate.',
      paragraphs: [
        `Participation in the BarnesVentures 16+ Member Gate is strictly limited to individuals who are at least ${STATIC_CONFIG.MEMBER_VAULT.MIN_AGE_YEARS} years of age.`,
        'Prior to initiating ID.me verification, members must digitally accept the Trusting Member Pledge committing to respectful, honest, and neurodiversity-safe interactions across BarnesVentures portals.'
      ],
      bullets: [
        'Minimum Age: 16 years or older (validated via ID.me when portal credentials are active).',
        'No Automated Falsification: Misrepresenting age, identity, or affiliation results in immediate receipt revocation.',
        'Inclusive Conduct: Harassment, ableist abuse, or hostile disruption is strictly prohibited.'
      ]
    },
    {
      id: 'accounts-credentials',
      number: '03',
      title: 'Google OAuth & Portable Token Responsibility',
      summary:
        'Outlines user responsibility for signed confirmation tokens and Google account security.',
      paragraphs: [
        'Member Gate access relies on your verified Google account. You are responsible for maintaining the security of your Google credentials and any portable 16+ confirmation tokens you copy to share with a participating Barnes Venture confirmation endpoint.',
        'While ID.me developer access is pending (including when placeholder values such as "n/a" are configured in server environment variables), the ID.me verification button remains safely disabled without exposing placeholder credentials.'
      ]
    },
    {
      id: 'acceptable-use',
      number: '04',
      title: 'Acceptable Use & Security Conduct',
      summary:
        'Prohibits abusive traffic, credential guessing, and circumvention of API or Firestore controls.',
      paragraphs: [
        'You agree not to probe, fuzz, overload, or attempt unauthorized access against /api/ventures/*, /api/idme/*, Cloud Firestore collections, or administrative endpoints.',
        'Automated scraping, key-stuffing against x-venture-api-key headers, or replaying expired HMAC receipts is strictly prohibited and logged in bounded operational audit trails.'
      ]
    },
    {
      id: 'intellectual-property',
      number: '05',
      title: 'Intellectual Property & Open Attribution',
      summary:
        'Protects portfolio assets while honoring third-party client and research attributions.',
      paragraphs: [
        'All portfolio copy, system diagrams, Mirror Review feature manuscripts, and BarnesVentures visual identity remain the property of Christopher Barnes / BarnesVentures unless explicitly marked otherwise.',
        'Formal project attributions remain preserved with full respect to original creators and clients, including Kayla Glass (RedLotus) for the foundational ODEN investigative framework and NorthWestSheds for client domain context.'
      ]
    },
    {
      id: 'disclaimers-liability',
      number: '06',
      title: 'Disclaimers & Limitation of Liability',
      summary:
        'Clarifies educational/informational scope and standard service warranties.',
      paragraphs: [
        'BarnesVentures.site and the 16+ Member Gate are provided on an "as-is" and "as-available" basis for portfolio review, advisory intake, and prototype verification. Quantitative metrics reflect documented historical engineering engagements and do not constitute investment, legal, or medical advice.',
        'To the fullest extent permitted by applicable law, Christopher Barnes and BarnesVentures shall not be liable for indirect, incidental, or consequential damages arising from temporary downtime, third-party OAuth outages, or downstream venture availability.'
      ]
    },
    {
      id: 'governing-law',
      number: '07',
      title: 'Governing Law, Termination & Updates',
      summary:
        'Specifies Washington State jurisdiction and how updates are communicated.',
      paragraphs: [
        `These Terms are governed by the laws of ${STATIC_CONFIG.LEGAL.JURISDICTION}, without regard to conflict-of-law principles.`,
        'You may terminate your Member Gate participation at any time via the Account Deletion tool on /Privacy-Policy. Continued use after an updated Effective Date constitutes acceptance of revised Terms.'
      ]
    }
  ]
};
