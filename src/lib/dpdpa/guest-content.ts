export type Pack = {
  slug: string;
  name: string;
  kind: string;
  scope: string;
  line: string;
  group: "core" | "addon";
  badge?: string;
  includes?: string;
  points: { title: string; text: string }[];
};

export const PACKS: Pack[] = [
  {
    slug: "website-privacy-fix",
    name: "Website Privacy Fix",
    kind: "Fixed price",
    scope: "Scoped with you",
    line: "We fix your existing website so its notice and consent meet DPDPA expectations, in about 10 working days. We do not build new websites.",
    group: "core",
    badge: "Start here",
    points: [
      { title: "Consent banner", text: "A banner with a real Reject option that holds trackers until the visitor agrees." },
      { title: "Notices", text: "A privacy notice and cookie policy in English and Hindi." },
      { title: "Forms", text: "Consent boxes on forms, unneeded fields removed and a data request form." },
      { title: "Proof", text: "Security fixes, a before-and-after report and a handover guide." },
    ],
  },
  {
    slug: "monitor",
    name: "PineBrook Monitor",
    kind: "Monthly plan",
    scope: "Scoped with you",
    line: "Websites keep changing. Every month we re-scan yours and tell you when something new goes wrong.",
    group: "core",
    points: [
      { title: "Monthly report", text: "Your score and its trend, kept as ongoing proof." },
      { title: "Alerts", text: "An email when a new tracker or form needs attention." },
      { title: "Dashboard", text: "Every scan and report in one place." },
      { title: "Higher plans", text: "A monthly DPDPA update, a data request tracker and a quarterly review call." },
    ],
  },
  {
    slug: "schools",
    name: "Schools and Coaching",
    kind: "Fixed price",
    scope: "By school size",
    line: "The website privacy fix plus the children's-data essentials, for schools and coaching institutes.",
    group: "addon",
    includes: "Website Privacy Fix",
    points: [
      { title: "Parent consent", text: "Consent forms for admissions and enquiries." },
      { title: "Student data notice", text: "Plain wording on what you hold about students and why." },
      { title: "Staff session", text: "A short guidance session for your staff." },
    ],
  },
  {
    slug: "workspace-security",
    name: "Email and Workspace Security",
    kind: "Fixed price",
    scope: "By number of users",
    line: "A review and fix of your Microsoft 365 or Google Workspace setup, the email and file systems most businesses run on.",
    group: "addon",
    points: [
      { title: "Sign-in", text: "Two-factor sign-in for every user and fewer admins." },
      { title: "Sharing and mail", text: "Limited external sharing and protection against fake emails." },
      { title: "Clean-up", text: "Ex-staff accounts closed, alerts and logs on, backup advice." },
      { title: "Proof", text: "A before-and-after security score and a handover guide." },
    ],
  },
  {
    slug: "training",
    name: "Staff DPDPA Training",
    kind: "Per session",
    scope: "Per session or per participant",
    line: "Most data leaks start with a staff mistake. A one to two hour session, online or on site, shaped to each role.",
    group: "addon",
    points: [
      { title: "By role", text: "Front desk, HR, marketing or IT, each with what they need." },
      { title: "Short quiz", text: "A quick check that the session landed." },
      { title: "Certificates", text: "Attendance records and certificates you can show." },
    ],
  },
  {
    slug: "contact-service",
    name: "Data Protection Contact",
    kind: "Monthly fee",
    scope: "By expected requests",
    line: "We act as your published contact for data questions, requests and complaints, so none go unanswered.",
    group: "addon",
    points: [
      { title: "Set-up", text: "A contact page and email for data questions." },
      { title: "Tracking", text: "Every request and complaint tracked against its 90-day deadline." },
      { title: "Replies", text: "We draft each reply for you to approve. You stay legally responsible." },
      { title: "Monthly summary", text: "What came in and how it was handled." },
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
