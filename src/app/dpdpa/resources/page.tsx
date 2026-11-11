import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { dpdpaMetadata, breadcrumbLd, faqLd, type FaqItem } from "../../../lib/dpdpa";
import { Band, Hero, JsonLd, Page, card, ctaBtn, h2, serif, wrap } from "../../../components/dpdpa/ui";

const path = "/dpdpa/resources";
const title = "DPDPA questions answered";
const description = "Ten plain answers about the Digital Personal Data Protection Act, the terms you will hear, and how it sits alongside CERT-In rules.";

// noindex until compliance signs off the pending answers and the sources below (#25, #32).
export const metadata = dpdpaMetadata({ title, description, path, index: false });

// Answers 6 to 9 are placeholders in the approved design. They stay marked pending, show no
// detail, and are left out of the FAQPage markup until compliance supplies the text.
const faqs: FaqItem[] = [
  {
    q: "What is the DPDPA?",
    a: "The Digital Personal Data Protection Act, 2023 is India's law on digital personal data. It sets duties for organisations that handle it and gives individuals rights over their data.",
    more: "The Act covers personal data in digital form, including data collected offline and then digitised. Organisations that decide why and how data is used are called Data Fiduciaries. The people the data is about are called Data Principals.",
  },
  {
    q: "Does the DPDPA apply to my business?",
    a: "If you handle digital personal data of people in India, it most likely does, whatever your size or sector. It can also apply to organisations abroad that offer goods or services to people in India.",
    more: "The Act has limited exemptions, and the government can set some by notification. Whether one applies to you is a question for your legal counsel. Our gap assessment records the facts they need.",
  },
  {
    q: "What is a Data Fiduciary versus a Data Processor?",
    a: "A Data Fiduciary decides why and how personal data is used. A Data Processor handles data on a fiduciary's behalf. The fiduciary carries the main duties.",
    more: "A fiduciary stays responsible for its processors, so the contract between them matters. The same organisation can be a fiduciary for some data and a processor for other data.",
  },
  {
    q: "How do notice and consent work?",
    a: "Before collecting data, you give a clear notice of what you collect and why. Consent must be free, specific and informed, and people must be able to withdraw it as easily as they gave it.",
    more: "The notice also tells people how to exercise their rights and how to complain to the Board. The Act allows some uses of data without consent. We map each of your uses to its basis.",
  },
  {
    q: "What rights do Data Principals have?",
    a: "People can ask for a summary of their data, correct or erase it, raise a grievance, and nominate someone to act for them.",
    more: "You need a route for people to make these requests and a way to track each one until it is closed. Erasure may be limited where another law requires you to keep the data.",
  },
  { q: "What are the penalties?", a: "[Answer pending compliance review. State the statutory maximums from the Act's Schedule, without fear-based framing.]", pending: true },
  { q: "Can personal data be transferred outside India?", a: "[Answer pending compliance review]", pending: true },
  { q: "What happens in a data breach?", a: "[Answer pending compliance review: notice to the Data Protection Board and affected people, and how this sits alongside CERT-In reporting.]", pending: true },
  { q: "When do the duties apply?", a: "[Answer pending compliance review: the phased timeline under the DPDP Rules.]", pending: true },
  {
    q: "Where should an organisation start?",
    a: "Start by mapping what personal data you hold and why. Then fix notices and consent, set up rights requests, and review your vendors.",
    more: "A short readiness check on the DPDPA page shows where you stand across five areas. A gap assessment then turns that into a ranked plan.",
  },
];

const nav = [
  "What is the DPDPA?",
  "Does it apply to my business?",
  "Fiduciary or processor?",
  "How do notice and consent work?",
  "What rights do people have?",
  "What are the penalties?",
  "Can data go abroad?",
  "What happens in a breach?",
  "When do the duties apply?",
  "Where should we start?",
];

const terms = [
  { t: "Data Fiduciary", d: "Decides why and how personal data is used." },
  { t: "Data Principal", d: "The person the data is about." },
  { t: "Data Processor", d: "Handles data on a fiduciary's behalf." },
  { t: "Consent Manager", d: "A registered service that lets people give and manage consent." },
  { t: "Significant Data Fiduciary", d: "A fiduciary the government names for extra duties." },
];

// Source links to be confirmed by compliance before the page is indexed (#32).
const sources = [
  { t: "Digital Personal Data Protection Act, 2023 (MeitY)", href: "https://www.meity.gov.in/writereaddata/files/Digital%20Personal%20Data%20Protection%20Act%202023.pdf" },
  { t: "Digital Personal Data Protection Rules, 2025 (Gazette notification)", href: "https://egazette.gov.in/" },
  { t: "CERT-In Directions, April 2022", href: "https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf" },
];

export default function Resources() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "DPDPA", path: "/dpdpa" }, { name: "FAQ and glossary", path }]), faqLd(faqs)]} />
      <Page>
        <Hero title="Your questions," em="answered" />

        <section className="px-6 md:px-12 pb-16 md:pb-24">
          <div className={`${wrap} flex flex-wrap gap-12 lg:gap-16 items-start`}>
            <nav aria-label="Questions" className="flex-[0_0_240px] max-w-full lg:sticky lg:top-28">
              <h2 className="m-0 mb-3 font-display text-xl font-medium">10 questions</h2>
              <ol className="list-none m-0 p-0 flex flex-col border-l border-[#bfcee9]">
                {nav.map((n, i) => (
                  <li key={n}>
                    <a href={`#q${i + 1}`} className="block -ml-px pl-4 py-1.5 text-sm text-[#374662] border-l-2 border-transparent hover:text-[#0a55ad] hover:border-[#0066D6] focus-visible:outline-2 focus-visible:outline-[#0066D6]">
                      {n}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="flex-[1_1_520px] min-w-0 border-t-2 border-[#0b1326]">
              {faqs.map((f, i) => (
                <article key={f.q} id={`q${i + 1}`} className="scroll-mt-28 py-9 border-b border-[#d9e2f1] flex flex-col gap-4">
                  <h2 className="m-0 font-display font-medium text-[28px] md:text-[34px] leading-[1.12]">{f.q}</h2>
                  <p className={`m-0 rounded-xl bg-[#eaf0f9] px-5 py-4 text-base ${f.pending ? "text-[#566485]" : "text-[#374662]"}`}>{f.a}</p>
                  {f.more && (
                    <details className="text-base text-[#374662]">
                      <summary className="cursor-pointer w-fit text-sm font-semibold text-[#0a55ad] marker:text-[#0a55ad]">More detail</summary>
                      <p className="m-0 mt-3 max-w-[640px]">{f.more}</p>
                    </details>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <Band tone="alt">
          <h2 className={h2}>Five terms you will hear</h2>
          <ul className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {terms.map((t) => (
              <li key={t.t} className={`${card} p-6 flex flex-col gap-2`}>
                <h3 className="m-0 font-display text-[24px] font-medium leading-[1.1]">{t.t}</h3>
                <p className="m-0 text-base text-[#374662]">{t.d}</p>
              </li>
            ))}
          </ul>
        </Band>

        <Band>
          <h2 className={h2}>DPDPA and CERT-In, side by side</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse border-t-2 border-[#0b1326] text-base">
              <thead>
                <tr>
                  <td className="py-4"></td>
                  <th scope="col" className="py-4 text-left text-xs font-normal uppercase tracking-wider text-[#566485]">DPDPA</th>
                  <th scope="col" className="py-4 text-left text-xs font-normal uppercase tracking-wider text-[#566485]">CERT-In Directions</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["What triggers it", "A personal data breach", "A cyber security incident"],
                  ["Who is told", "Data Protection Board and affected people", "CERT-In"],
                  ["Deadline", "[Pending compliance review]", "[Pending compliance review]"],
                ].map(([k, a, b]) => (
                  <tr key={k} className="border-t border-[#d9e2f1]">
                    <th scope="row" className="py-5 pr-6 text-left font-semibold">{k}</th>
                    <td className="py-5 pr-6 text-[#374662]">{a}</td>
                    <td className="py-5 text-[#374662]">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="m-0 font-display text-[28px] font-medium">Sources</h3>
            <ul className="list-none m-0 p-0 flex flex-col gap-2 text-base">
              {sources.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-[#0a55ad] hover:underline underline-offset-4">
                    {s.t}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Band>

        <section className="px-6 md:px-12 py-16 md:py-24 bg-[#0b1326]">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-8`}>
            <h2 className="m-0 flex-[1_1_480px] font-display font-medium text-[36px] md:text-[56px] leading-[1.04] tracking-[-0.02em] text-white">
              Now see where <em className={`${serif} text-[#4fc3f0]`}>you stand</em>
            </h2>
            <Link href="/dpdpa#readiness" className={ctaBtn}>
              Start the readiness check <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </Page>
    </>
  );
}
