import type { FaqItem } from "@/lib/seo/dpdpa";

/*
  Content for the sector pages and the industries hub.

  BFSI follows the approved design. The other four sectors were drafted from the hub card
  one-liners in the same shape and are NOT reviewed. They stay noindex and out of the sitemap
  (indexed: false) until compliance signs them off under #25.
*/

export type DataKind = "health" | "financial" | "children" | "location" | "employee";
export const dataKinds: { key: DataKind; label: string }[] = [
  { key: "health", label: "Health" },
  { key: "financial", label: "Financial" },
  { key: "children", label: "Children's" },
  { key: "location", label: "Location" },
  { key: "employee", label: "Employee" },
];

export type Sector = {
  slug: string;
  name: string;
  tableLabel: string;
  blurb: string;
  linkLabel: string;
  title: string;
  em: string;
  lede: string;
  journey: { t: string; tag: string }[];
  hard: { t: string; d: string }[];
  stages: [string, string, string];
  faqs: FaqItem[];
  checklist: string;
  checklistLine: string;
  main: DataKind[];
  indexed: boolean;
};

export const sectors: Sector[] = [
  {
    slug: "healthcare",
    name: "Healthcare",
    tableLabel: "Healthcare",
    blurb: "Patient records, consent for minors, emergency care.",
    linkLabel: "See healthcare",
    title: "DPDPA for",
    em: "hospitals, labs and clinics",
    lede: "Healthcare organisations hold some of the most sensitive data people have, and share it across doctors, labs, insurers and apps. The Act asks you to show consent, purpose and retention at every step of care.",
    journey: [
      { t: "Registration", tag: "CONSENT" },
      { t: "Consultation", tag: "PURPOSE" },
      { t: "Diagnostics", tag: "SECURITY" },
      { t: "Patient requests", tag: "RIGHTS" },
      { t: "Records", tag: "RETENTION" },
    ],
    hard: [
      { t: "Emergency care and consent", d: "Care cannot wait for a form. Systems need a clear route for emergencies and a record afterwards." },
      { t: "Records versus erasure", d: "Clinical rules may require you to keep records that a patient asks you to delete." },
      { t: "Labs and messaging", d: "Reports travel by email and chat. Each hop needs to be known and secured." },
      { t: "Minors and guardians", d: "Care for children needs consent from a parent or guardian that you can verify." },
    ],
    stages: ["Map data across hospital systems, labs and apps.", "Consent at registration, rights requests at the desk and online.", "Vendor reviews and breach drills on a schedule."],
    faqs: [
      { q: "Can we treat a patient in an emergency without consent?", a: "The Act has provisions for some medical emergencies. We help you build the process and the record, and your counsel confirms how the provision applies to you." },
      { q: "Can a patient ask us to delete their record?", a: "A patient can ask. Retention rules for clinical records may still require you to keep it. Your data map should show which rule applies to each record type." },
      { q: "Who gives consent for a child?", a: "A parent or lawful guardian. You need a way to verify who is acting for the child." },
      { q: "Are our lab and software vendors processors?", a: "Usually, when they handle data on your behalf. Contracts should say what they may do with it." },
      { q: "Where should a hospital start?", a: "With a map of where patient data is created, stored and shared, then notices and consent at registration." },
    ],
    checklist: "healthcare checklist",
    checklistLine: "One page: the duties that matter most for hospitals, labs and clinics, in order.",
    main: ["health", "children"],
    indexed: false,
  },
  {
    slug: "bfsi",
    name: "BFSI",
    tableLabel: "BFSI",
    blurb: "KYC data, financial records, many third parties.",
    linkLabel: "See BFSI",
    title: "DPDPA for",
    em: "banks, insurers and lenders",
    lede: "Financial firms hold detailed personal data from onboarding to account closure, and share it with many partners. The Act asks you to show consent, purpose and retention at every step of that journey.",
    journey: [
      { t: "Onboarding", tag: "CONSENT" },
      { t: "KYC", tag: "PURPOSE" },
      { t: "Transactions", tag: "SECURITY" },
      { t: "Support", tag: "RIGHTS" },
      { t: "Account closure", tag: "RETENTION" },
    ],
    hard: [
      { t: "Retention versus erasure", d: "Sector rules may require you to keep records that a customer asks you to delete." },
      { t: "Third-party sharing", d: "Bureaus, agents and fintech partners all touch the same data." },
      { t: "Marketing consent", d: "Cross-selling needs its own purpose and its own choice." },
      { t: "Legacy systems", d: "Core banking platforms that were never built to delete." },
    ],
    stages: ["Map data across core banking, CRM and partners.", "Consent at onboarding, rights requests in the app.", "Vendor reviews and breach drills on a schedule."],
    faqs: [
      { q: "How does DPDPA sit alongside RBI and IRDAI rules?", a: "Sector rules still apply. Where both cover the same record, we list each duty against its source so your legal team can confirm which one governs." },
      { q: "Can a customer ask us to delete KYC records?", a: "A customer can ask, but rules that require you to keep KYC records may apply. Your data map should show which rule covers each record and how long it runs." },
      { q: "Are our fintech partners processors?", a: "Often, when they handle data for you under your instructions. Some may be fiduciaries in their own right. The contract and the purpose decide, so we review each one." },
      { q: "Do we need consent for credit checks?", a: "It depends on the legal basis you rely on for each use. We map each use to its basis and check that the notice matches." },
      { q: "Where should a bank start?", a: "With a map of data across core banking, CRM and partners, then notices and consent at onboarding." },
    ],
    checklist: "BFSI checklist",
    checklistLine: "One page: the duties that matter most for financial firms, in order.",
    main: ["financial"],
    indexed: true,
  },
  {
    slug: "edtech",
    name: "EdTech",
    tableLabel: "EdTech",
    blurb: "Children's data and verifiable parental consent.",
    linkLabel: "See EdTech",
    title: "DPDPA for",
    em: "schools, platforms and learning apps",
    lede: "Learning products collect data about children, often through a school or a parent. The Act asks for verifiable parental consent and limits how you can track and target children.",
    journey: [
      { t: "Sign-up", tag: "CONSENT" },
      { t: "Learning", tag: "PURPOSE" },
      { t: "Assessments", tag: "SECURITY" },
      { t: "Parent requests", tag: "RIGHTS" },
      { t: "Leaving the platform", tag: "RETENTION" },
    ],
    hard: [
      { t: "Parental consent", d: "You need a way to confirm that the adult is a parent or guardian." },
      { t: "Tracking and ads", d: "Analytics and advertising on products used by children need a careful look." },
      { t: "School and platform roles", d: "Who decides why data is used, the school or you, shapes your duties." },
      { t: "Old accounts", d: "Learners leave. Their data should not stay forever." },
    ],
    stages: ["Map data across the app, school systems and analytics.", "Parental consent at sign-up, deletion when learners leave.", "Vendor reviews and breach drills on a schedule."],
    faqs: [
      { q: "Do we always need parental consent?", a: "For children, the Act asks for verifiable consent from a parent or guardian, with limited exceptions set by the Rules. We map which of your uses fall under it." },
      { q: "Can we use analytics on a learning app?", a: "Be careful. The Act limits tracking and targeted advertising aimed at children. We review each tool you use." },
      { q: "Is the school or are we the fiduciary?", a: "It depends on who decides why and how the data is used. Contracts should say so plainly." },
      { q: "Where should an EdTech team start?", a: "With a map of what data you hold about learners, then consent at sign-up." },
    ],
    checklist: "EdTech checklist",
    checklistLine: "One page: the duties that matter most for learning products, in order.",
    main: ["children"],
    indexed: false,
  },
  {
    slug: "ecommerce",
    name: "E-commerce and retail",
    tableLabel: "E-commerce",
    blurb: "Marketing consent, payments, delivery partners.",
    linkLabel: "See e-commerce",
    title: "DPDPA for",
    em: "online stores and retailers",
    lede: "Shops collect contact, payment and location data and pass it to many partners to take an order from click to delivery. The Act asks for a clear purpose for each use.",
    journey: [
      { t: "Sign-up", tag: "CONSENT" },
      { t: "Checkout", tag: "SECURITY" },
      { t: "Delivery partners", tag: "SHARING" },
      { t: "Support", tag: "RIGHTS" },
      { t: "Account closure", tag: "RETENTION" },
    ],
    hard: [
      { t: "Marketing consent", d: "Marketing needs its own choice, separate from placing an order." },
      { t: "Delivery and payment partners", d: "Each partner that touches an order is part of your data map." },
      { t: "Location and device data", d: "Location and app data need a stated purpose." },
      { t: "Customer lists", d: "Old accounts and mailing lists should not live forever." },
    ],
    stages: ["Map data across the store, payments and partners.", "Consent at sign-up, rights requests in the account page.", "Vendor reviews and breach drills on a schedule."],
    faqs: [
      { q: "Can we email customers about new products?", a: "Marketing needs its own purpose and its own choice, so ordering from you is not agreement to marketing. We check your notices and sign-up flow." },
      { q: "Are payment and delivery partners processors?", a: "Often, when they act on your instructions. We review each contract." },
      { q: "How long can we keep order data?", a: "Only as long as the purpose needs it and any rule requires it. Your data map should record a limit for each data type." },
      { q: "Where should a retailer start?", a: "With a map of data across the store, payments and delivery, then marketing consent." },
    ],
    checklist: "e-commerce checklist",
    checklistLine: "One page: the duties that matter most for online retail, in order.",
    main: ["financial", "location"],
    indexed: false,
  },
  {
    slug: "saas",
    name: "SaaS and IT services",
    tableLabel: "SaaS and IT",
    blurb: "Often a processor for clients, sometimes a fiduciary too.",
    linkLabel: "See SaaS and IT",
    title: "DPDPA for",
    em: "software and IT service firms",
    lede: "Software firms often handle personal data for their customers, and hold their own staff and user data too. Your role changes by dataset, and so do your duties.",
    journey: [
      { t: "Contract", tag: "PURPOSE" },
      { t: "Data intake", tag: "SECURITY" },
      { t: "Sub-processors", tag: "SHARING" },
      { t: "Customer requests", tag: "RIGHTS" },
      { t: "Offboarding", tag: "RETENTION" },
    ],
    hard: [
      { t: "Two roles at once", d: "You may be a processor for client data and a fiduciary for your own." },
      { t: "Sub-processors", d: "Every tool and cloud service that touches client data is part of the chain." },
      { t: "Customer requests", d: "Clients will ask you to help with rights requests and deletion." },
      { t: "Staff data", d: "Employee data carries duties too, and is the main concern for many IT firms." },
    ],
    stages: ["Map each dataset and mark your role for it.", "Contract terms, request handling and deletion built into the product.", "Sub-processor reviews and breach drills on a schedule."],
    faqs: [
      { q: "Are we a processor or a fiduciary?", a: "Often both. You are a processor for data you handle for clients and a fiduciary for data you decide how to use, such as your staff and your own users." },
      { q: "What do clients expect from us?", a: "Clear contract terms, help with rights requests and deletion, and prompt notice of any breach." },
      { q: "Do our sub-processors matter?", a: "Yes. Clients will ask who else touches their data, so keep a current list." },
      { q: "Where should we start?", a: "With a data map that marks each dataset as processor or fiduciary, then your contracts." },
    ],
    checklist: "SaaS and IT checklist",
    checklistLine: "One page: the duties that matter most for software and IT firms, in order.",
    main: ["employee"],
    indexed: false,
  },
];

export const getSector = (slug: string) => sectors.find((s) => s.slug === slug);
