export type Pack = { slug: string; name: string; line: string; points: { title: string; text: string }[] };

export const PACKS: Pack[] = [
  {
    slug: "consulting",
    name: "Assessment Pack",
    line: "Know where you stand. A gap assessment shows what personal data you hold, where it goes and which obligations under the Act are not yet met.",
    points: [
      { title: "Scope", text: "Agree what is in scope: systems, teams and data." },
      { title: "Discover", text: "Interviews, system reviews and data mapping." },
      { title: "Assess", text: "Score each obligation and rank the gaps." },
      { title: "Roadmap", text: "A sequenced plan your team can act on." },
    ],
  },
  {
    slug: "implementation",
    name: "Implementation Pack",
    line: "Fix it, safely. Our engineers build the controls the Act needs into your live systems without breaking the customer experience.",
    points: [
      { title: "Consent flows", text: "Notices and choices in your apps and forms, with a record of every consent and its withdrawal." },
      { title: "Rights request handling", text: "A route for people to see, correct or erase their data, tracked from request to closure." },
      { title: "Retention and deletion", text: "Retention rules per data type, and deletion jobs that run on schedule." },
      { title: "Access controls", text: "Who can see what, logged, with encryption where it matters." },
    ],
  },
  {
    slug: "governance",
    name: "Governance Pack",
    line: "Keep it working. Controls drift as systems, vendors and teams change, so we keep them current through the year.",
    points: [
      { title: "DPO support", text: "An outside Data Protection Officer, or backing for the one you have." },
      { title: "Periodic reviews", text: "Scheduled checks against the Act and the Rules as they change." },
      { title: "Breach runbooks", text: "Who does what, and who is told, when personal data is exposed." },
      { title: "Vendor monitoring", text: "Processors re-assessed as contracts renew." },
    ],
  },
];

export const QUESTIONS: { q: string; a: string; more: string }[] = [
  {
    q: "What is the DPDPA?",
    a: "The Digital Personal Data Protection Act, 2023 is India's law on digital personal data. It sets duties for organisations that handle it and gives individuals rights over their data.",
    more: "The Act covers personal data in digital form, including data collected offline and then digitised. Organisations that decide why and how data is used are called Data Fiduciaries. The people the data is about are called Data Principals.",
  },
  {
    q: "Does the DPDPA apply to my business?",
    a: "If you handle digital personal data of people in India, it most likely does, whatever your size or sector. It can also apply to organisations abroad that offer goods or services to people in India.",
    more: "The Act has limited exemptions, and the government can set some by notification. Whether one applies to you is a question for your legal counsel.",
  },
  {
    q: "How do notice and consent work?",
    a: "Before collecting data, you give a clear notice of what you collect and why. Consent must be free, specific and informed, and people must be able to withdraw it as easily as they gave it.",
    more: "The notice also tells people how to exercise their rights and how to complain to the Board. The Act allows some uses of data without consent.",
  },
  {
    q: "What rights do Data Principals have?",
    a: "People can ask for a summary of their data, correct or erase it, raise a grievance, and nominate someone to act for them.",
    more: "You need a route for people to make these requests and a way to track each one until it is closed. Erasure may be limited where another law requires you to keep the data.",
  },
  {
    q: "Where should an organisation start?",
    a: "Start by mapping what personal data you hold and why. Then fix notices and consent, set up rights requests, and review your vendors.",
    more: "A website scan shows where your public site stands. A gap assessment then turns that into a ranked plan.",
  },
];

export const TERMS: { term: string; meaning: string }[] = [
  { term: "Data Fiduciary", meaning: "Decides why and how personal data is used." },
  { term: "Data Principal", meaning: "The person the data is about." },
  { term: "Data Processor", meaning: "Handles data on a fiduciary's behalf." },
  { term: "Consent Manager", meaning: "A registered service that lets people give and manage consent." },
  { term: "Significant Data Fiduciary", meaning: "A fiduciary the government names for extra duties." },
];

export const SOURCES: { title: string; href: string }[] = [
  { title: "Digital Personal Data Protection Act, 2023 (MeitY)", href: "https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf" },
  { title: "Digital Personal Data Protection Rules, 2025 (Gazette notification)", href: "https://egazette.gov.in/" },
  { title: "CERT-In Directions, April 2022", href: "https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf" },
];
