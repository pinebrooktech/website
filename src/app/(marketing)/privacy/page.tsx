import type { Metadata } from "next";
import Link from "next/link";
import { Band, Card, GlassPanel, SectionHeading } from "@/components/ui";
import { DATA_CONTACT, RETENTION } from "@/components/ConsentNotice";

const title = "Privacy Policy | PineBrook Technologies";
const description =
  "How PineBrook Technologies collects, uses, keeps and protects personal data under the Digital Personal Data Protection Act, 2023.";
const url = "https://pinebrooktechnologies.com/privacy";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: url, languages: { en: url, hi: `${url}/hi`, "x-default": url } },
  openGraph: {
    type: "website",
    url,
    title,
    description,
    images: [{ url: "https://pinebrooktechnologies.com/og-image.jpg", width: 1200, height: 630, alt: "PineBrook Privacy Policy" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://pinebrooktechnologies.com/og-image.jpg"],
  },
};

const h2 = "m-0 font-display text-2xl font-normal tracking-tight text-ink md:text-3xl";
const mail = "font-normal text-link underline underline-offset-2 hover:text-ink";

export default function PrivacyPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://pinebrooktechnologies.com/" },
        { "@type": "ListItem", position: 2, name: "Privacy Policy", item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Privacy Policy | PineBrook Technologies",
      url,
      description,
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Band className="pb-8 pt-36 md:pb-12 md:pt-44">
        <div className="mx-auto max-w-[1000px]">
          <SectionHeading as="h1" title="Privacy" accent="Policy" lead={
              <>
                Updated December 2026 ·{" "}
                <Link href="/privacy/hi" hrefLang="hi" lang="hi" className={mail}>
                  हिन्दी में पढ़ें
                </Link>
              </>
            }
          />
        </div>
      </Band>

      <Band tone="alt" className="py-12 md:py-16">
        <div className="mx-auto max-w-[1000px] space-y-12 text-base text-text md:text-lg">

            <GlassPanel className="md:p-8">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true"></span>
                <h2 className="m-0 font-display text-xl font-bold text-ink md:text-2xl">
                  Notice of personal data collection on enquiry forms
                </h2>
              </div>
              <p className="mb-4 text-xs font-bold uppercase tracking-wider text-text-muted">
                As required under Section 5 of the Digital Personal Data Protection Act, 2023
              </p>
              <div className="space-y-3 rounded-xl border border-rule bg-field p-5 text-sm leading-relaxed text-ink md:text-base">
                <p className="m-0 font-normal text-ink">
                  When you submit your information through any enquiry form on this website:
                </p>
                <p className="m-0 text-text-muted">
                  We collect your name, company, phone, email and location only to reply to this enquiry and arrange a call. We keep them for {RETENTION}, do not share them for marketing, and you can withdraw consent at any time. You can ask us to see, correct or erase your data, raise a complaint, or nominate someone to act for you, by writing to{" "}
                  <a href={`mailto:${DATA_CONTACT}`} className={mail}>
                    {DATA_CONTACT}
                  </a>
                  . You can also complain to the Data Protection Board of India.
                </p>
              </div>
            </GlassPanel>

            <section className="space-y-4">
              <h2 className={h2}>
                Overview and Data Fiduciary
              </h2>
              <p className="text-text-muted leading-relaxed">
                PineBrook Technologies Pvt. Ltd. (&quot;PineBrook&quot; or &quot;we&quot;) is a Data Fiduciary under the Digital Personal Data Protection Act, 2023. We process personal data lawfully, openly and only for the purposes stated in this policy.
              </p>
              <p className="text-text-muted leading-relaxed">
                Our registered address: <br />
                <strong className="font-bold text-ink">PineBrook Technologies Pvt. Ltd.</strong><br />
                518, 519 CPL-1 Tower, 43-A, IT Park, Dehradun, Uttarakhand, India, 248001<br />
                Email:{" "}
                <a href={`mailto:${DATA_CONTACT}`} className={mail}>
                  {DATA_CONTACT}
                </a>
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>
                Data we collect
              </h2>
              <p className="text-text-muted leading-relaxed">
                We collect only the personal data you give us when you send an enquiry, book a discovery call or write to our team. This covers:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-text-muted">
                <li>Contact details: full name, work email address and telephone number.</li>
                <li>Professional details: company name, role and city or location.</li>
                <li>Enquiry content: project requirements, operational problems, team size needs and anything you write in a message field.</li>
                <li>DPDPA readiness answers and scores. When you finish the readiness check, your answers and organisation details are kept in your browser until you sign in, and are discarded if you have not signed in within seven days. Once you sign in, we save them to your account in the PineBrook workspace and remove the copy from your browser. Nothing is sent before you sign in.</li>
                <li>Technical data: browser details and IP address in our hosting provider&apos;s server logs, used only for security monitoring and site stability. This website uses Vercel Web Analytics to count page views. It sets no cookies, does not follow you across other websites and keeps no profile of you; it records only the page visited, referrer, country, device and browser. It uses no advertising tools.</li>
                <li>Map: the footer of every page shows our office on an embedded Google Maps map. When it comes into view, your browser loads it from Google, which receives your IP address and browser details and may set its own cookies, under Google&apos;s privacy policy. We receive nothing from it. The &quot;Get directions&quot; link also opens Google Maps.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>
                Purpose of processing
              </h2>
              <p className="text-text-muted leading-relaxed">
                We process your personal data only to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-text-muted">
                <li>Respond to your business enquiries and advisory requests.</li>
                <li>Arrange and hold introductory calls and discovery assessments.</li>
                <li>Assess possible technical, GCC and engineering partnership scopes.</li>
              </ul>
              <p className="text-text-muted leading-relaxed">
                We do not sell, rent or trade your personal information, and we do not use your contact details for unsolicited third-party marketing. Enquiries go straight into PineBrook&apos;s own systems; no spreadsheet, CRM or other third-party service receives them.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>
                Lawful basis and consent
              </h2>
              <p className="text-text-muted leading-relaxed">
                We process your enquiry data on the basis of your consent, which you give by submitting a form on this website, as Section 6 of the DPDPA, 2023 provides.
              </p>
              <p className="text-text-muted leading-relaxed">
                You can withdraw your consent at any time. Withdrawal does not affect the lawfulness of processing done before it. To withdraw, email us at{" "}
                <a href={`mailto:${DATA_CONTACT}`} className={mail}>
                  {DATA_CONTACT}
                </a>.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>
                Data retention
              </h2>
              <p className="text-text-muted leading-relaxed">
                We keep enquiry details for at most {RETENTION} from the date you submit them, unless a business relationship, commercial agreement or legal obligation requires us to keep them longer. When the retention period ends or the purpose is served, we delete or anonymise the data.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>
                Security safeguards
              </h2>
              <p className="text-text-muted leading-relaxed">
                We protect personal data against unauthorised access, alteration, disclosure and accidental destruction. Our controls include TLS encryption in transit, role-based access limits and secure hosting.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>
                Your rights under the DPDPA
              </h2>
              <p className="text-text-muted leading-relaxed">
                As a Data Principal under the DPDPA, 2023, you have these rights:
              </p>
              <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 pt-2 md:grid-cols-2">
                <Card as="li">
                  <h3 className="m-0 mb-1 font-bold text-ink">Right to access information</h3>
                  <p className="m-0 text-sm text-text-muted">
                    Ask for a summary of the personal data we hold about you and how we process it.
                  </p>
                </Card>
                <Card as="li">
                  <h3 className="m-0 mb-1 font-bold text-ink">Right to correction and erasure</h3>
                  <p className="m-0 text-sm text-text-muted">
                    Ask us to correct inaccurate or outdated data, complete incomplete data, or delete data we no longer need.
                  </p>
                </Card>
                <Card as="li">
                  <h3 className="m-0 mb-1 font-bold text-ink">Right to grievance redressal</h3>
                  <p className="m-0 text-sm text-text-muted">
                    Raise a question or complaint about how we handle your data with our Data Protection and Grievance Officer, or complain to the Data Protection Board of India.
                  </p>
                </Card>
                <Card as="li">
                  <h3 className="m-0 mb-1 font-bold text-ink">Right to Nominate</h3>
                  <p className="m-0 text-sm text-text-muted">
                    Nominate a person to exercise your rights if you are incapacitated.
                  </p>
                </Card>
              </ul>
            </section>

            <section className="space-y-4 border-t border-rule pt-4">
              <h2 className={h2}>
                Contact and grievance redressal
              </h2>
              <p className="text-text-muted leading-relaxed">
                For questions, rights requests or data protection grievances, contact our team:
              </p>
              <Card>
                <p className="m-0 text-sm md:text-base text-ink leading-relaxed">
                  <strong className="font-bold">Data Protection and Grievance Officer</strong><br />
                  PineBrook Technologies Pvt. Ltd.<br />
                  518, 519 CPL-1 Tower, 43-A, IT Park, Dehradun, India, 248001<br />
                  Email:{" "}
                  <a href={`mailto:${DATA_CONTACT}`} className={mail}>
                    {DATA_CONTACT}
                  </a>
                </p>
              </Card>
              <p className="text-text-muted leading-relaxed">
                We resolve every grievance within 30 days of receiving it. If you are not satisfied with our reply, or we do not reply in time, you can complain to the Data Protection Board of India.
              </p>
            </section>

        </div>
      </Band>
    </>
  );
}
