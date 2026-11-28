import { MirrorReviewFeatureData } from '../types';

export const mirrorReviewFeature: MirrorReviewFeatureData = {
  publicationName: 'Mirror Review',
  publicationUrl: 'https://www.mirrorreview.com/magazines/',
  editionTitle:
    'Resilience Architects: The DevOps & SRE Visionaries Building Unbreakable Systems for Fintech, Climate-Tech & Legal-Tech in 2026',
  coverHeadline: 'Designing Resilience Across Technology, People, and the Physical World',
  coverSubheadline:
    'Cover Story Profile & Executive Thought Leadership Article ("Seeing Around Corners") by Christopher Barnes',
  entityName: 'BarnesVentures',
  entityNote:
    'Working title pending Pierce County registration (Bonney Lake, WA), hosted at BarnesVentures.site. Organized into three branches — NeuroDiverse Support, Family Ventures, and Legal/Educational — all pre-client and pre-revenue in active development or open beta.',
  location: 'Bonney Lake, Washington',
  targetRelease: 'November / December 2026 Edition',
  commonThreadQuote:
    "Every venture I've founded shares a common thread: they exist to serve people who have been overlooked by existing systems.",
  commonThreadParagraphs: [
    'BarnesVentures is not a single operating company but a portfolio organized the way Christopher Barnes architects software: by function, with clear boundaries between domains. NeuroDiverse Support holds RapportVerse (Rapprt.Space), Ascend ATS, and Mentra Collective; Family Ventures holds MiniBarnMaster (under Lake Tapps parent brand NorthWestSheds, NWSheds.com) and LifeCreatesArt; and Legal/Educational holds ODEN Nexus, a spin-off and enhancement of an open-source evidence-mapping system shared by RedLotus (Artistic_Guide3656, OdenSystem.com).',
    'Beneath the differences runs one architectural posture. Every platform treats accessibility as an invariant for neurodivergent users—from WCAG 2.1/2.2 AA contrast and keyboard navigation to low-stimulation reading modes and cognitive-load safeguards. Every platform builds privacy into its architecture through per-user data isolation, encryption, PII and entity redaction, audit trails, and default-denied telemetry where appropriate.',
    'And every platform identifies the boundary, validates what crosses it, and surfaces potential failure modes—misleading job edits, exposed personal details, poorly bounded simulations, broken assets, unsuitable structural specs, or missing legal records—before they cause harm.'
  ],
  closingAdviceQuote:
    'Invest in observability, automate the predictable, and build a culture where failure is a learning opportunity, not a blame game.',
  pullQuotes: [
    {
      quote: "Whether it's a Kubernetes cluster or a geodesic dome, resilience comes from the same principles.",
      context: 'On bridging software SRE and Pacific Northwest structural planning'
    },
    {
      quote: 'Quality advice should be measured by outcomes, not hours billed.',
      context: 'On BarnesVentures advisory philosophy'
    },
    {
      quote: 'Where others see isolated incidents, I see patterns. Where others see code, I see interactions and dependencies.',
      context: 'On neurodivergent systems thinking with dyslexia and dyscalculia'
    }
  ],
  metrics: [
    {
      value: '99.98%',
      label: 'Trading Floor Availability',
      context: 'Citi Equity Derivatives pricing SME ($2.5M+/day flow)'
    },
    {
      value: '-30%',
      label: 'Incident Resolution Time',
      context: 'Follow-the-sun APAC, EMEA & NAM handoffs'
    },
    {
      value: '-60%',
      label: 'Repeat Incidents',
      context: 'Root-cause engineering & <5s feed failover'
    },
    {
      value: '+75%',
      label: 'Deployment Frequency',
      context: 'Jenkins/Docker CI/CD at 99.9% pipeline uptime'
    },
    {
      value: '-70%',
      label: 'Engineer Ramp-Up Time',
      context: 'Standardized playbooks & onboarding docs'
    }
  ],
  pillars: [
    {
      id: 'fintech',
      title: 'Fintech & Trust Systems',
      failureDefinition: 'Financial loss, regulatory breach, reputational damage, or opaque hiring/social trust barriers.',
      resilienceStrategy: 'Zero-downtime redundancy, audit trails, compliance-first architecture, deterministic matching, and consent-first privacy invariants.',
      ventures: ['RapportVerse', 'Ascend ATS', 'Mentra Collective']
    },
    {
      id: 'climate-tech',
      title: 'Climate-Tech & Physical Craft',
      failureDefinition: 'Physical risk: structures unable to withstand Cascade snow loads, coastal moisture, or broken digital media pipelines.',
      resilienceStrategy: 'Deterministic Washington State climate-engineering guardrails under NorthWestSheds, regional metrics, self-healing asset registries, and client-side media transcoding.',
      ventures: ['MiniBarnMaster', 'LifeCreatesArt']
    },
    {
      id: 'legal-tech',
      title: 'Legal-Tech & Civic Accountability',
      failureDefinition: 'Evidentiary gaps, orphaned graph links, missed FOIA deadlines, or compromised researcher privacy.',
      resilienceStrategy: 'Local-first storage, Guardian write-time validation surfacing missing records as Investigative Breadcrumbs, BYOK encryption, and one-click PII redaction.',
      ventures: ['ODEN Nexus']
    }
  ],
  essays: [
    {
      id: 'seeing-around-corners',
      indexLabel: '01',
      title: 'Seeing Around Corners: A Systems Approach to AI Resilience',
      leadQuote:
        "I don't just write code; I map systems. I look at how components interact, where failure points hide, and how to architect for resilience before problems surface.",
      paragraphs: [
        'AI resilience begins long before a system encounters a fault. Shaped in part by dyslexia and dyscalculia, Christopher Barnes looks for patterns and dependencies that may not be immediately visible—examining unclear boundaries, missing information, poorly defined handoffs, or brittle assumptions.',
        'That perspective shapes every platform across BarnesVentures: RapportVerse treats trust boundaries as design requirements, Ascend ATS exposes post-application job edits, ODEN Nexus identifies missing relationships in evidence graphs, and MiniBarnMaster brings Cascade environmental conditions into the design process before a structure is configured.'
      ]
    },
    {
      id: 'ai-as-amplifier',
      indexLabel: '02',
      title: 'AI Resilience: An Amplifier, Not a Replacement',
      leadQuote:
        'AI should accelerate an engineer’s ability to recognize patterns and anticipate failures. It should never replace accountability for the decisions that follow.',
      paragraphs: [
        'In MiniBarnMaster, climate guidance deliberately moved away from a purely AI-driven process toward a deterministic guide based on Washington State and Pierce County requirements, reserving AI for project summaries and design assistance so structural specifications remain dependable, not merely plausible.',
        'Ascend ATS applies a similar principle through its Three-Tier Prompt Matrix—pairing a deterministic local heuristic baseline with optional Gemini-powered taxonomy so quota limits or latency fall back cleanly to rule-based parsing. In RapportVerse, trust calculations remain fixed while AI is restricted to bounded, opt-in advisory layers.'
      ]
    },
    {
      id: 'resilience-from-day-one',
      indexLabel: '03',
      title: 'Designing for Resilience From Day One',
      leadQuote:
        'Reliability, accessibility, and documentation are engineering foundations—not upgrades to be added after a product is built.',
      paragraphs: [
        'In RapportVerse, an adapted NASA JPL "Power of 10" safety standard works alongside ITIL v4 change governance: modular functions, zero compiler warnings, deterministic timer and listener teardown, changelog discipline, and regression testing.',
        'Across the rest of BarnesVentures, Mentra Collective bounds Monte Carlo simulations and guards mathematical inputs against malformed values, while ODEN Nexus embeds ITIL v4 change gates and root-cause protocols from early development so missing information stays visible rather than silently ignored.'
      ]
    },
    {
      id: 'observability-and-systems-mindset',
      indexLabel: '04',
      title: 'Observability & A Systems Mindset for Technology Leaders',
      leadQuote:
        'Invest in observability, automate the predictable, and build a culture where failure is a learning opportunity, not a blame game.',
      paragraphs: [
        'A resilient system must make its internal behavior visible early enough for engineers to spot subtle telemetry drift before it degrades into a user-facing outage. AI-assisted triage can correlate logs and surface relevant runbooks, while engineers retain full context and final judgment.',
        'Technology leaders must design around the consequences of failure when information is incomplete, dependencies shift, or external services go offline—pairing predictive observability with a blameless culture that turns every failure into systemic learning.'
      ]
    }
  ],
  documents: [
    {
      id: 'cover-page',
      title: 'Front Cover Placement',
      subtitle: 'November 2026 Edition · MirrorReview.com',
      pdfPath: '/assets/aistudio/Christopher_Barnes_Cover_Page_115eaa1d.pdf',
      pageCountLabel: '1 Page · Print Cover',
      description:
        'Official Mirror Review front cover design featuring Christopher Barnes, Founder of BarnesVentures, under the Resilience Architects 2026 special edition.'
    },
    {
      id: 'cover-story',
      title: 'Reviewed Cover Story',
      subtitle: 'Designing Resilience Across Technology, People, and the Physical World',
      pdfPath: '/assets/aistudio/MR_Cover_Story_Christopher_Barnes_-_Reviewed_ea23996b.pdf',
      pageCountLabel: '7-Page Reviewed Profile',
      description:
        'Reviewed leadership cover story covering Citi Equity Derivatives pricing SME & 99.98% uptime, Revature Associate DevOps Engineer CI/CD automation, and all six BarnesVentures platforms.'
    },
    {
      id: 'cxo-article',
      title: 'Reviewed CXO Article',
      subtitle: 'Seeing Around Corners: A Systems Approach to AI Resilience',
      pdfPath: '/assets/aistudio/MR_CXO_Article__Christopher_Barnes_-_Reviewed_ee03dae3.pdf',
      pageCountLabel: '3-Page Reviewed Essay',
      description:
        'Reviewed executive thought-leadership article exploring neurodivergent systems thinking, deterministic AI boundaries, day-one resilience, and predictive observability.'
    },
    {
      id: 'portfolio-feature',
      title: 'BarnesVentures Feature Copy',
      subtitle: 'Expanded 3-Part Portfolio & Leadership Manuscript',
      pdfPath: '/assets/aistudio/MIRROR_REVIEW_FEATURE_f6d0404b.pdf',
      pageCountLabel: '5-Page Feature Copy',
      description:
        'Structured breakdown of the three BarnesVentures branches, the Common Thread thesis, and systems-architecture trade-offs across all six platforms.'
    }
  ]
};
