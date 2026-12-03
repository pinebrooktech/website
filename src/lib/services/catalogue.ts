// PineBrook's services and the ten areas of the DPDPA readiness assessment: the one place they are written.
// SOLUTIONS is read by the website's solution cards (src/components/ExecutionGap.tsx), the footer's Solutions column
// (src/components/site/nav.ts), the workspace's Services page, the sign-in reel and the request form. READINESS_AREAS is
// read by the readiness form (public and workspace) and its scorer, src/lib/dpdpa/readiness.ts. Nothing else keeps a copy.

export const SITE = "https://pinebrooktechnologies.com";

/** `icon` is the icon key: the path of a 24 by 24 stroke icon, drawn the same way on the website and in the workspace. */
export type Solution = { title: string; description: string; solution: string; icon: string; href?: string };

/** The choice for a requirement that fits none of the services. */
export const GENERAL = "something-else";

/** A service's key, as in /services?request=manual-processes and the footer's /#manual-processes. */
export const slugOf = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const SOLUTIONS: Solution[] = [
  {
    title: "High IT Costs",
    description: "Lower IT costs. Higher operational efficiency. Predictable IT spending",
    solution:
      "Vendor consolidation, cloud optimization audits, and direct regional capability center placement to reduce operational overhead by up to 40%.",
    icon: "M2 5h20v14H2z M2 10h20 M6 15h4",
  },
  {
    title: "Manual Processes",
    description: "Turn manual effort into business value through intelligent automation.",
    solution:
      "Custom operational scripts, secure local LLM processing pipelines, and structured workflow automations that return hours of productivity to your core team.",
    icon: "M3 12a9 9 0 0 1 15-6.7L21 8 M21 3v5h-5 M21 12a9 9 0 0 1-15 6.7L3 16 M3 21v-5h5",
  },
  {
    title: "Poor Governance",
    description: "Greater visibility across vendors, projects, and operations—without the complexity",
    solution:
      "Establishing unified ITIL governance frameworks, hourly dashboard check-ins, and dedicated project managers to secure strict SLA compliance.",
    icon: "M12 3v18 M7 21h10 M3 7h18 M6 7l-3 7a3 3 0 0 0 6 0z M18 7l-3 7a3 3 0 0 0 6 0z",
  },
  {
    title: "Disconnected Systems",
    description: "Real-time information. Faster decisions. Better business outcomes.",
    solution:
      "API middleware integration, secure data bridging, and real-time database synchronization to automate information flow across your tools.",
    icon: "M9 2h6v6H9z M2 16h6v6H2z M16 16h6v6h-6z M5 16v-4h14v4 M12 8v4",
  },
  {
    title: "Technology Debt",
    description: "Modern technology. Faster innovation. Lower maintenance",
    solution:
      "Strategic codebase refactoring, modular containerization (Docker/Kubernetes), and systematic technology upgrades with zero-downtime cutovers.",
    icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  },
  {
    title: "Lack of Automation",
    description: "Automate processes. Accelerate growth.",
    solution:
      "Implementing automated testing, automated CI/CD code deployments, and programmatic cloud resource scaling to support business growth without staff bloat.",
    icon: "M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M1 14h6 M9 8h6 M17 16h6",
  },
  {
    title: "Limited Visibility",
    description: "Real-time insights. Smarter decisions. Greater control.",
    solution: "Building real-time dashboard telemetry, unified log indexing, and customized automated executive reporting systems.",
    icon: "M2 2l20 20 M6.7 6.7C4 8.4 2 12 2 12s4 7 10 7c2 0 3.8-.6 5.3-1.6 M10 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-2.2 3",
  },
  {
    title: "Talent Constraints",
    description: "Skilled talent. Faster delivery. Greater continuity.",
    solution:
      "Sourcing dedicated developers from our Uttarakhand university pipeline, providing local stability and preventing high city-center turnover rates.",
    icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  },
  {
    title: "Execution Bottlenecks",
    description: "Move from planning to measurable business outcomes",
    solution:
      "Embedded technical architects, agile delivery leads, and structured daily checkpoints to turn strategy into operating reality.",
    icon: "M6 3v12 M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M18 9a9 9 0 0 1-9 9",
  },
  {
    title: "DPDPA Compliance",
    description: "Core DPDPA duties apply from 13 May 2027. Map your data, fix the gaps, keep it working.",
    solution:
      "Readiness assessment: score ten areas of the Act and get a 90-day roadmap. Implementation: consent, rights requests, retention and vendor controls, built in. Governance: DPO support, breach runbooks and ongoing reviews.",
    icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4",
    href: `${SITE}/dpdpa`,
  },
];

/** The nine problems PineBrook solves, in order: every service but DPDPA Compliance (the tenth, which has its own page and band). The home cards, the footer and the sign-in reel show these. */
export const PROBLEMS: Solution[] = SOLUTIONS.filter((item) => !item.href);

export type Area = { key: string; name: string; weight: number; questions: string[]; fix: string; children?: true };

/** The weights are the share each area carries in the readiness score. */
export const READINESS_AREAS: Area[] = [
  {
    key: "notice",
    name: "Notice",
    weight: 8,
    questions: ["A plain-language notice is shown wherever personal data is collected", "The notice is offered in the languages your users use"],
    fix: "Add itemised notices at every form, in English and local languages",
  },
  {
    key: "consent",
    name: "Consent",
    weight: 14,
    questions: [
      "Consent is taken separately for each purpose (not bundled or pre-ticked) and recorded",
      "Users can withdraw consent as easily as they gave it, and it reaches every system",
    ],
    fix: "Implement a consent record and withdrawal that reaches every system",
  },
  {
    key: "purpose",
    name: "Purpose and minimisation",
    weight: 8,
    questions: ["Every data field collected is mapped to a stated purpose", "Data is used only for the purpose notified"],
    fix: "Build a data map and remove fields with no purpose",
  },
  {
    key: "retention",
    name: "Retention and erasure",
    weight: 10,
    questions: ["Retention periods are defined for each data type", "Data is deleted automatically when the purpose ends, backups included"],
    fix: "Set retention rules and automate deletion, including backups",
  },
  {
    key: "rights",
    name: "People's rights",
    weight: 10,
    questions: [
      "A channel exists for access, correction, erasure and nomination requests",
      "Requests and grievances are tracked and answered within set timelines",
    ],
    fix: "Launch a rights-request workflow with identity checks, timers and a named grievance contact",
  },
  {
    key: "security",
    name: "Security safeguards",
    weight: 16,
    questions: [
      "Personal data is encrypted in transit and at rest",
      "Admin access is role-based with MFA and is reviewed regularly",
      "Vulnerability testing is done regularly and findings are fixed",
    ],
    fix: "Encrypt data, enforce MFA and roles, test and fix vulnerabilities",
  },
  {
    key: "logging",
    name: "Logging and breach",
    weight: 10,
    questions: ["Access and change logs are kept for at least one year and monitored", "A tested breach plan exists (Board, affected people, CERT-In)"],
    fix: "Centralise logs with alerts and run a breach drill",
  },
  {
    key: "children",
    name: "Children's data",
    weight: 6,
    children: true,
    questions: ["Age is checked where minors may use the service", "Verifiable parental consent is taken; no tracking or targeted ads for children"],
    fix: "Add age checks and parental consent; switch off tracking for minors",
  },
  {
    key: "vendors",
    name: "Vendors and processors",
    weight: 8,
    questions: ["A register lists every vendor handling personal data and what they receive", "Vendor contracts include data-protection and deletion terms"],
    fix: "Build a vendor register and update contracts",
  },
  {
    key: "governance",
    name: "Governance",
    weight: 10,
    questions: ["A named owner or DPO and a grievance contact are published", "Management gets regular privacy reports and staff are trained"],
    fix: "Name an owner, publish the grievance contact, start staff training",
  },
];
