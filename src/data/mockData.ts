import { FounderProfile, FoundingVenture, Holding, InvestmentPod } from '../types';
import founderVenturesData from './founder_ventures.json';

export const astroNightProfile: FounderProfile = {
  name: "AstroNight",
  realName: "Christopher (Chris) Barnes",
  title: "Resilient Systems Specialist | DevOps Engineer | Founder & Lead SRE",
  preferredTitle: "Resilient Systems Specialist | DevOps Engineer | Founder & Lead SRE",
  pronouns: "He/They",
  heroTagline: "I see systems where others see only code.",
  heroSubtitle: "Resilience is designed in, not patched on.",
  elevatorPitch: "Systems thinker, founder, and mission-driven engineer who transforms high-stakes reliability challenges into automated, resilient systems. Maintained 99.98% uptime for Citi's equity derivatives trading floor while reducing incident resolution by 30% through intelligent automation and cross-regional collaboration.",
  sponsorshipStatement: "Seeking sponsors, not just employers—leaders who understand that inclusion isn't simply about accommodation, but about unlocking perspectives that see around corners.",
  avatar: "/assets/aistudio/Chris1_e544347d.png",
  email: "Chris.Barnes.2000@me.com",
  phone: "+1 (253) 224-1952",
  github: "https://github.com/ChrisBarnes2000",
  linkedin: "https://linkedin.com/in/ChrisBarnes2000",
  location: "Bonney Lake, WA (Remote/Hybrid)",
  bio: "AstroNight is my gaming, YouTube, and Discord creator tag — dedicated to deep tactical gameplay, procedural sandboxes, and strategic community exploration across Hytale, Minecraft, and Chess.",
  experience: [
    "Citi Group - Application Support Analyst & Pricing SME (Equity Derivatives)",
    "Revature - Associate DevOps Engineer",
    "FIRST Robotics Mentor - Graham Kapowsin High School",
    "BarnesVentures / RapportVerse - Founder & Systems Architect",
    "BarnesVentures / Ascend ATS - Founder & Lead Architect",
    "BarnesVentures / Mentra Collective - Founder & Lead SRE",
    "BarnesVentures / ODEN Nexus - Creator & Lead Architect, Nexus Enhancements (Derivative of ODEN by Kayla Glass / RedLotus, 2026–Present)",
    "BarnesVentures / MiniBarnMaster - Founder & Lead SRE (NorthWestSheds)",
    "BarnesVentures / LifeCreatesArt - Full-Stack Architect & Lead Engineer"
  ],
  gamingProfile: {
    tag: "AstroNight",
    title: "Gaming Creator & Community Lead",
    bio: "Content creator and gamer exploring emergent systems, procedural generation, Redstone engineering, and tactical masteries.",
    platforms: {
      youtube: "https://youtube.com/@AstroNight",
      discord: "https://discord.gg/astronight",
      twitch: "https://twitch.tv/astronight"
    },
    games: [
      {
        id: "hytale",
        name: "Hytale",
        genre: "Adventure RPG & World-Building",
        tagline: "Anticipated sandbox RPG combining adventure with community server architecture.",
        focus: "Procedural generation, modding architecture, world scripts, and adventure exploration.",
        highlights: [
          "Server Architecture & Custom Scripting",
          "Procedural World-Building Analysis",
          "Community Guild & Lore Exploration"
        ],
        icon: "⚔️",
        status: "Anticipated Focus"
      },
      {
        id: "minecraft",
        name: "Minecraft",
        genre: "Technical Sandbox & Redstone Engineering",
        tagline: "High-complexity survival builds, Redstone computational logic, and automated farms.",
        focus: "Applying systems-thinking to automated contraptions, resource farms, and community servers.",
        highlights: [
          "Redstone Logic & Computational Circuits",
          "Automated Farming & Sorting Systems",
          "Technical Survival Multiplayer (SMP)"
        ],
        icon: "⛏️",
        status: "Active Series"
      },
      {
        id: "chess",
        name: "Chess",
        genre: "Classical & Rapid Strategy",
        tagline: "Cognitive pattern recognition, positional board control, and tactical calculation.",
        focus: "Deep analytical pattern recognition matching dyslexia's spatial strengths with board geometry.",
        highlights: [
          "Positional Control & Pawn Structures",
          "Rapid & Classical Time Controls",
          "Endgame Calculation & Tactical Puzzles"
        ],
        icon: "♟️",
        status: "Ongoing Study"
      }
    ]
  },
  cvDetails: {
    professionalProfile: "DevOps Engineer and Application Support Specialist with proven ex-Citi Equity Derivatives (EQD) experience who transforms high-stakes reliability challenges into automated, resilient systems. Maintained 99.98% system availability for Citi's equity derivatives trading desks processing $2.5M+/day while reducing incident resolution by 30% through intelligent automation. Leverages neurodivergent system-thinking (Dyslexia/Dyscalculia) to bridge innovative problem-finding with disciplined execution in financial technology and distributed cloud environments.",
    cognitiveApproach: "Neurodivergent (Dyslexia/Dyscalculia) system-thinker • Holistic pattern recognizer • Methodical executor • Cross-functional technical translator",
    competencies: {
      reliability: [
        "99.98% System Uptime in HFT / High-Stakes Trading Environments",
        "Predictive Incident Response & MTTR Reduction (-30%)",
        "Proactive Root Cause Analysis (-60% Repeat Incidents, -80% Downtime)",
        "Disaster Recovery, Chaos Resilience & Failover Planning",
        "Telemetry Observability Stacks (Prometheus, Grafana, Loki)"
      ],
      devops: [
        "Automated CI/CD Pipeline Architecture (Jenkins, GitHub Actions, Docker)",
        "Container Orchestration & Scaling (Kubernetes, Docker Swarm)",
        "Infrastructure as Code & Multi-Region Setup (Terraform, AWS, GCP)",
        "Automated Production Blue-Green Deployments (99.9% Pipeline Uptime)",
        "Config Management & Secret Hardening"
      ],
      fintech: [
        "Equity Derivatives & High-Frequency Trading Desk Support ($2.5M+/day)",
        "FIX Protocol Message Flows & Automated Validation (Python)",
        "Regulatory Compliance, Audit Trails & Risk Hardening",
        "Options Pricing Infrastructure & Black-Scholes Model Decoupling",
        "APAC/EMEA/NAM 'Follow-The-Sun' Global Collaboration Model"
      ],
      architecture: [
        "Full-Stack TypeScript / Node.js / React / Vite Architectures",
        "Cloud Firestore Real-Time DB & Attribute-Based Security Rules",
        "Server-Side API Key Encapsulation & Reverse-Proxy Security",
        "Neurodivergent Accessibility (Dynamic Typography & Soft-Green Overlays)",
        "Deterministic Matching Algorithms & Structured LLM Schema Parsers"
      ]
    },
    workExperience: [
      {
        role: "Application Support Analyst & Pricing SME - Equity Derivatives",
        company: "Citi (via Revature)",
        location: "New York, NY (Hybrid / Remote)",
        period: "Dec 2022 – Oct 2024",
        profileUrl: "https://app.revature.com/profile/ChrisBarnes",
        resources: [
          {
            label: "Revature Profile",
            url: "https://app.revature.com/profile/ChrisBarnes",
            kind: "profile"
          }
        ],
        bullets: [
          "Extreme Reliability & Pricing SME: Served as Subject Matter Expert supporting Citi's equity derivatives pricing application, maintaining 99.98% system availability across trading desks processing $2.5M+/day.",
          "High-Pressure Incident Triage: Resolved 95% of critical production incidents within strict 15-minute SLAs and executed automated third-party feed failover in under five seconds.",
          "Global Follow-The-Sun Handover: Redesigned cross-regional operational workflows across APAC, EMEA, and NAM desks, slashing mean time to resolution (MTTR) by 30% and lifting team productivity by 30%.",
          "Root Cause Analysis & Vulnerability Remediation: Conducted five-whys RCAs and fault-injection drills to address systemic failure modes, reducing repeat incidents by 60% and downtime by 80%.",
          "Team Scalability & Documentation: Authored standardized operational playbooks and onboarding documentation, reducing new engineer ramp-up time by 70%.",
          "Automation & Data Integrity: Engineered Python validation scripts and SQL audit pipelines, increasing trade flow accuracy by 25% and automating ServiceNow SLA reporting (+85% compliance transparency)."
        ]
      },
      {
        role: "Associate DevOps Engineer",
        company: "Revature",
        location: "Remote",
        period: "Jun 2022 – Oct 2024",
        profileUrl: "https://app.revature.com/profile/ChrisBarnes",
        resources: [
          {
            label: "Revature Profile",
            url: "https://app.revature.com/profile/ChrisBarnes",
            kind: "profile"
          },
          {
            label: "RevaturePro Portfolio PDF",
            url: "/assets/aistudio/RevaturePro_-_Portfolio_8da1b603.pdf",
            kind: "pdf"
          }
        ],
        bullets: [
          "CI/CD Transformation: Architected Jenkins, GitHub Actions, and Docker pipelines for financial-sector engagements, increasing deployment frequency by 75% at 99.9% pipeline uptime.",
          "Infrastructure as Code (IaC): Authored reusable Terraform configurations and Kubernetes cluster definitions, cutting multi-region infrastructure setup time by 35%.",
          "Observability & Proactive Telemetry: Deployed unified Grafana, Prometheus, and Splunk/Loki monitoring stacks, reducing application downtime by 80% through predictive anomaly alerts.",
          "RevaturePro Portfolio & EKS Delivery: Served as Head of Monitoring (Grafana, Loki, Prometheus, Kubernetes State Metrics, Terraform) and Git Master/DevOps Engineer across AWS EKS Blue-Green and Flask CI/CD pipelines with SonarQube, Pytest, and automated smoke/stress tests."
        ]
      },
      {
        role: "Product Manager & Lead Backend Developer",
        company: "New Harmony Cafe",
        location: "San Francisco Bay Area, CA",
        period: "Jul 2020 – Dec 2020",
        bullets: [
          "Led an agile team of 5 engineers and UX designers using SCRUM sprint cadences, accelerating feature velocity by 20%.",
          "Maintained 100% backend uptime for digital storefronts and order management platforms supporting over 1,000 daily active users.",
          "Reduced issue resolution time by 30% through automated ticketing and regression triage."
        ]
      }
    ],
    education: [
      {
        degree: "Bachelor of Applied Computer Science – Backend Web & Data Science",
        school: "Dominican University of California",
        period: "2019 – 2021"
      },
      {
        degree: "Associate of Science – Computer Science (GPA 3.09, Phi Theta Kappa Honor Society)",
        school: "Pierce College at Puyallup",
        period: "2017 – 2019"
      }
    ],
    volunteerLeadership: [
      {
        role: "FIRST Robotics Mentor",
        organization: "Graham Kapowsin High School",
        period: "2021 – 2022",
        details: "Taught mechanical automation, systems thinking, sensor integration, and Gracious Professionalism to high school robotics competitors."
      },
      {
        role: "Client & Alumni Ambassador",
        organization: "Revature",
        period: "June 2022 – Present",
        profileUrl: "https://app.revature.com/profile/ChrisBarnes",
        details: "Mentored incoming Software Engineers on client culture, timesheet workflows, Discord & 1-on-1 check-ins, and issue escalation under the Revature Client Ambassador Program. Featured in Revature's Ambassador Spotlight (Python DevOps, Citi NYC 99.98% uptime, advocating dyslexia as a strategic advantage) and active in NY/NJ Alumni Gatherings ('Together We Thrive', Dec 2024).",
        resources: [
          {
            label: "Revature Profile",
            url: "https://app.revature.com/profile/ChrisBarnes",
            kind: "profile"
          },
          {
            label: "Ambassador Spotlight PDF",
            url: "/assets/aistudio/_AmbassadorAbout-ChrisBarnes_2762c2f5.pdf",
            kind: "pdf"
          },
          {
            label: "Client Ambassador Briefing PDF",
            url: "/assets/aistudio/Revature_Software_Engineer_Client_Ambassador_Program_Briefing_e9b803b3.pdf",
            kind: "pdf"
          },
          {
            label: "NY/NJ Winter Gathering PDF",
            url: "/assets/aistudio/RevatureWinterGathering_NY_NJ_20241219_1700-1900_9e63c501.pdf",
            kind: "pdf"
          }
        ]
      },
      {
        role: "Computer Science Lab Assistant & Peer Tutor",
        organization: "Pierce College",
        period: "2018 – 2019",
        details: "Provided one-on-one debugging assistance, data structure walkthroughs, and foundational algorithmic instruction for undergraduate CS students."
      }
    ],
    accommodations: [
      "Document presentation preferences for dyslexia (PDF & DOCX): Prefer soft-green background (#E2F0D9) and serif typography (Georgia) for long-form downloadable documents and review files.",
      "Human-evaluated interviews and practical demonstrations over automated AI filters.",
      "Scenario-based technical reviews with prep materials provided in advance.",
      "Extended time allowances for timed evaluations."
    ]
  }
};

export const founderVentures: FoundingVenture[] = founderVenturesData.founder_ventures as FoundingVenture[];

export const consultingServices = [
  {
    id: "sre-architecture",
    title: "SRE & Reliability Architecture",
    description: "Architecting mission-critical reliability infrastructure, SLA/SLO definition, failover automation, and disaster recovery plans modeled on Wall Street high-frequency trading resilience.",
    deliverables: ["Architecture Audit & Single Point of Failure (SPOF) Analysis", "Automated Health Checks & Self-Healing Playbooks", "Global Follow-The-Sun Handover Procedures"]
  },
  {
    id: "devops-iac",
    title: "DevOps & CI/CD Pipeline Modernization",
    description: "Containerization with Kubernetes and Docker, blue-green deployment pipelines with Jenkins/GitHub Actions, and multi-region infrastructure as code with Terraform.",
    deliverables: ["Zero-Downtime Pipeline Architecture", "Terraform Multi-Cloud Reusable Modules", "Continuous Integration Security & Secret Hardening"]
  },
  {
    id: "observability",
    title: "Telemetry & Observability Stack",
    description: "Complete observability design with Grafana, Prometheus, and Loki. Moving from reactive alert fatigue to proactive anomaly detection.",
    deliverables: ["Custom Performance & Error Budget Dashboards", "Low-Latency Alerting Threshold Rules", "Root Cause Analysis (RCA) Runbooks"]
  },
  {
    id: "neurodiversity",
    title: "Neurodiversity in Tech Advisory",
    description: "Consulting on inclusive engineering leadership, cognitive accessibility workflows, and designing engineering systems that empower non-linear thinkers.",
    deliverables: ["Cognitive Accessibility Tooling Review", "Inclusive Interview & Onboarding Frameworks", "Systems-Thinking Workshops"]
  }
];

// Fallback dummy collections if referenced
export const initialHoldings: Holding[] = [];
export const initialPods: InvestmentPod[] = [];
export const sustainabilityIndexAssets: any[] = [];
export const simulationSteps: any[] = [];
