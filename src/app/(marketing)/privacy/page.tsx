import type { Metadata } from "next";
import Link from "next/link";
import { DATA_CONTACT, RETENTION } from "../../components/ConsentNotice";

const title = "Privacy Policy | PineBrook Technologies";
const description =
  "How PineBrook Technologies collects, uses, keeps and protects personal data under the Digital Personal Data Protection Act, 2023.";
const url = "https://pinebrooktechnologies.com/privacy";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: url },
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
      <div className="bg-[#f8fafd] text-[#0b1326] text-base md:text-lg leading-relaxed selection:bg-[#0b1326] selection:text-white min-h-screen">
        {/* Header Section */}
        <section className="px-6 md:px-12 pt-36 md:pt-44 pb-12 border-b border-[#d9e2f1]">
          <div className="max-w-[1000px] mx-auto">
            <h1 className="font-display font-medium text-4xl md:text-5xl lg:text-6xl text-[#0b1326] tracking-tight mb-4">
              Privacy Policy
            </h1>
            <p className="text-sm md:text-base text-[#374662]">
             Updated November 2026
            </p>
          </div>
        </section>

        {/* Content Body */}
        <div className="px-6 md:px-12 py-12 md:py-16">
          <div className="max-w-[1000px] mx-auto space-y-12">
            
            {/* Prominent Consent Notice Box (Moved from forms) */}
            <div className="bg-[#eef3fb] border border-[#bfcee9] rounded-2xl p-6 md:p-8 shadow-[0_4px_20px_rgba(11,19,38,0.04)]">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0066D6]"></span>
                <h2 className="text-xl md:text-2xl font-semibold text-[#0b1326] m-0 font-display">
                  Notice of personal data collection on enquiry forms
                </h2>
              </div>
              <p className="text-xs uppercase tracking-wider text-[#374662] font-semibold mb-4">
                As required under Section 5 of the Digital Personal Data Protection Act, 2023
              </p>
              <div className="p-5 bg-white rounded-xl border border-[#d9e2f1] text-[#0b1326] text-sm md:text-base leading-relaxed space-y-3">
                <p className="font-medium text-[#0b1326]">
                  When you submit your information through any enquiry form on this website:
                </p>
                <p className="text-[#374662]">
                  We collect your name, company, phone, email and location only to reply to this enquiry and arrange a call. We keep them for {RETENTION}, do not share them for marketing, and you can withdraw consent at any time. You can ask us to see, correct or erase your data, raise a complaint, or nominate someone to act for you, by writing to{" "}
                  <a href={`mailto:${DATA_CONTACT}`} className="text-[#0066D6] underline hover:text-[#0053b0] font-medium">
                    {DATA_CONTACT}
                  </a>.
                </p>
              </div>
            </div>

            {/* Section: Overview */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Overview and Data Fiduciary
              </h2>
              <p className="text-[#374662] leading-relaxed">
                PineBrook Technologies Pvt. Ltd. (&quot;PineBrook&quot; or &quot;we&quot;) is a Data Fiduciary under the Digital Personal Data Protection Act, 2023. We process personal data lawfully, openly and only for the purposes stated in this policy.
              </p>
              <p className="text-[#374662] leading-relaxed">
                Our registered address: <br />
                <strong className="text-[#0b1326]">PineBrook Technologies Pvt. Ltd.</strong><br />
                518, 519 CPL-1 Tower, 43-A, IT Park, Dehradun, Uttarakhand, India, 248001<br />
                Email:{" "}
                <a href={`mailto:${DATA_CONTACT}`} className="text-[#0066D6] hover:underline">
                  {DATA_CONTACT}
                </a>
              </p>
            </section>

            {/* Section: Data Collected */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Data we collect
              </h2>
              <p className="text-[#374662] leading-relaxed">
                We collect only the personal data you give us when you send an enquiry, book a discovery call or write to our team. This covers:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-[#374662]">
                <li>Contact details: full name, work email address and telephone number.</li>
                <li>Professional details: company name, role and city or location.</li>
                <li>Enquiry content: project requirements, operational problems, team size needs and anything you write in a message field.</li>
                <li>DPDPA readiness answers and scores, only if you send them with a call request from the readiness check. Otherwise they stay in your browser.</li>
                <li>Technical data: browser details and IP address in our hosting provider&apos;s server logs, used only for security monitoring and site stability. This website uses no analytics, advertising or tracking tools, and loads no third-party maps or calendars.</li>
              </ul>
            </section>

            {/* Section: Purpose of Processing */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Purpose of processing
              </h2>
              <p className="text-[#374662] leading-relaxed">
                We process your personal data only to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-[#374662]">
                <li>Respond to your business enquiries and advisory requests.</li>
                <li>Arrange and hold introductory calls and discovery assessments.</li>
                <li>Assess possible technical, GCC and engineering partnership scopes.</li>
              </ul>
              <p className="text-[#374662] leading-relaxed">
                We do not sell, rent or trade your personal information, and we do not use your contact details for unsolicited third-party marketing. Enquiries go straight into PineBrook&apos;s own systems; no spreadsheet, CRM or other third-party service receives them.
              </p>
            </section>

            {/* Section: Lawful Basis & Consent */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Lawful basis and consent
              </h2>
              <p className="text-[#374662] leading-relaxed">
                We process your enquiry data on the basis of your consent, which you give by submitting a form on this website, as Section 6 of the DPDPA, 2023 provides.
              </p>
              <p className="text-[#374662] leading-relaxed">
                You can withdraw your consent at any time. Withdrawal does not affect the lawfulness of processing done before it. To withdraw, email us at{" "}
                <a href={`mailto:${DATA_CONTACT}`} className="text-[#0066D6] underline hover:text-[#0053b0]">
                  {DATA_CONTACT}
                </a>.
              </p>
            </section>

            {/* Section: Data Retention */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Data retention
              </h2>
              <p className="text-[#374662] leading-relaxed">
                We keep enquiry details for at most {RETENTION} from the date you submit them, unless a business relationship, commercial agreement or legal obligation requires us to keep them longer. When the retention period ends or the purpose is served, we delete or anonymise the data.
              </p>
            </section>

            {/* Section: Security Safeguards */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Security safeguards
              </h2>
              <p className="text-[#374662] leading-relaxed">
                We protect personal data against unauthorised access, alteration, disclosure and accidental destruction. Our controls include TLS encryption in transit, role-based access limits and secure hosting.
              </p>
            </section>

            {/* Section: Data Principal Rights */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Your rights under the DPDPA
              </h2>
              <p className="text-[#374662] leading-relaxed">
                As a Data Principal under the DPDPA, 2023, you have these rights:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-xl border border-[#d9e2f1] bg-white">
                  <h3 className="font-semibold text-[#0b1326] mb-1">Right to access information</h3>
                  <p className="text-sm text-[#374662]">
                    Ask for a summary of the personal data we hold about you and how we process it.
                  </p>
                </div>
                <div className="p-5 rounded-xl border border-[#d9e2f1] bg-white">
                  <h3 className="font-semibold text-[#0b1326] mb-1">Right to correction and erasure</h3>
                  <p className="text-sm text-[#374662]">
                    Ask us to correct inaccurate or outdated data, complete incomplete data, or delete data we no longer need.
                  </p>
                </div>
                <div className="p-5 rounded-xl border border-[#d9e2f1] bg-white">
                  <h3 className="font-semibold text-[#0b1326] mb-1">Right to grievance redressal</h3>
                  <p className="text-sm text-[#374662]">
                    Raise a question or complaint about how we handle your data with our Data Protection and Grievance Officer.
                  </p>
                </div>
                <div className="p-5 rounded-xl border border-[#d9e2f1] bg-white">
                  <h3 className="font-semibold text-[#0b1326] mb-1">Right to Nominate</h3>
                  <p className="text-sm text-[#374662]">
                    Nominate a person to exercise your rights if you are incapacitated.
                  </p>
                </div>
              </div>
            </section>

            {/* Section: Grievance Officer & Contact */}
            <section className="space-y-4 pt-4 border-t border-[#d9e2f1]">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Contact and grievance redressal
              </h2>
              <p className="text-[#374662] leading-relaxed">
                For questions, rights requests or data protection grievances, contact our team:
              </p>
              <div className="p-6 bg-white rounded-xl border border-[#bfcee9]">
                <p className="text-sm md:text-base text-[#0b1326] leading-relaxed">
                  <strong>Data Protection and Grievance Officer</strong><br />
                  PineBrook Technologies Pvt. Ltd.<br />
                  518, 519 CPL-1 Tower, 43-A, IT Park, Dehradun, India, 248001<br />
                  Email:{" "}
                  <a href={`mailto:${DATA_CONTACT}`} className="text-[#0066D6] font-semibold underline hover:text-[#0053b0]">
                    {DATA_CONTACT}
                  </a>
                </p>
              </div>
            </section>

          </div>
        </div>
      </div>
    </>
  );
}
