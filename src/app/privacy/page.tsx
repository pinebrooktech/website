import type { Metadata } from "next";
import Link from "next/link";
import { DATA_CONTACT, RETENTION } from "../../components/ConsentNotice";

const title = "Privacy Policy | PineBrook Technologies";
const description =
  "PineBrook Technologies Privacy Policy. Learn how we collect, use, retain, and protect personal data in compliance with the Digital Personal Data Protection Act, 2023.";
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
             Updated - Novemner, 2026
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
                  Notice of Personal Data Collection (Form Enquiries)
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
                  We collect your <strong>name</strong>, <strong>company</strong>, <strong>phone</strong>, <strong>email</strong>, and <strong>location</strong> only to reply to this enquiry and arrange a call. We keep them for <strong>{RETENTION}</strong>, do not share them for marketing, and you can withdraw consent at any time. You can ask us to see, correct or erase your data, raise a complaint, or nominate someone to act for you, by writing to{" "}
                  <a href={`mailto:${DATA_CONTACT}`} className="text-[#0066D6] underline hover:text-[#0053b0] font-medium">
                    {DATA_CONTACT}
                  </a>.
                </p>
              </div>
            </div>

            {/* Section: Overview */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Overview &amp; Data Fiduciary
              </h2>
              <p className="text-[#374662] leading-relaxed">
                PineBrook Technologies Pvt. Ltd. (&ldquo;PineBrook&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) operates as a Data Fiduciary under the Digital Personal Data Protection Act, 2023. We are committed to processing personal data lawfully, transparently, and strictly for specified, legitimate purposes.
              </p>
              <p className="text-[#374662] leading-relaxed">
                Our registered address is: <br />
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
                Data We Collect
              </h2>
              <p className="text-[#374662] leading-relaxed">
                We only collect personal data that you voluntarily provide to us when submitting an inquiry, scheduling a discovery session, or contacting our team:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-[#374662]">
                <li><strong className="text-[#0b1326]">Contact Information:</strong> Full name, corporate email address, and telephone number.</li>
                <li><strong className="text-[#0b1326]">Professional Details:</strong> Company or organization name, role or designation, and geographical location / city.</li>
                <li><strong className="text-[#0b1326]">Inquiry Context:</strong> Project requirements, operational bottlenecks, team sizing needs, or comments provided in message fields.</li>
                <li><strong className="text-[#0b1326]">Technical Data:</strong> Basic browser metadata, IP address, and anonymized aggregate usage logs used exclusively for performance, security monitoring, and site stability.</li>
              </ul>
            </section>

            {/* Section: Purpose of Processing */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Purpose of Processing
              </h2>
              <p className="text-[#374662] leading-relaxed">
                We process your personal data solely for specific, declared purposes:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-[#374662]">
                <li>Responding directly to your business inquiries and advisory requests.</li>
                <li>Coordinating and conducting introductory calls or discovery assessments.</li>
                <li>Evaluating prospective technical, GCC, or engineering partnership scopes.</li>
              </ul>
              <p className="text-[#374662] leading-relaxed">
                We <strong>do not</strong> sell, rent, or trade your personal information. We do not use your contact information for unsolicited third-party marketing campaigns.
              </p>
            </section>

            {/* Section: Lawful Basis & Consent */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Lawful Basis &amp; Consent
              </h2>
              <p className="text-[#374662] leading-relaxed">
                Our processing of your enquiry data is grounded in clear, affirmative consent given by you when submitting a form on our platform (as provided under Section 6 of the DPDPA, 2023).
              </p>
              <p className="text-[#374662] leading-relaxed">
                You have the statutory right to withdraw your consent at any time. Withdrawing consent does not affect the lawfulness of processing undertaken prior to the withdrawal. To withdraw consent, simply email us at{" "}
                <a href={`mailto:${DATA_CONTACT}`} className="text-[#0066D6] underline hover:text-[#0053b0]">
                  {DATA_CONTACT}
                </a>.
              </p>
            </section>

            {/* Section: Data Retention */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Data Retention Period
              </h2>
              <p className="text-[#374662] leading-relaxed">
                We retain enquiry details for a maximum period of <strong>{RETENTION}</strong> from the date of submission, unless an active business relationship, commercial agreement, or statutory compliance obligation requires longer preservation. Once the retention period lapses or your purpose is served, your data is securely deleted or anonymized.
              </p>
            </section>

            {/* Section: Security Safeguards */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Security Safeguards
              </h2>
              <p className="text-[#374662] leading-relaxed">
                We implement industry-standard technical, operational, and organizational security controls to protect personal data against unauthorized access, alteration, disclosure, or accidental destruction. This includes transport layer encryption (TLS), role-based access restrictions, and secure hosting environments.
              </p>
            </section>

            {/* Section: Data Principal Rights */}
            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Your Rights under DPDPA
              </h2>
              <p className="text-[#374662] leading-relaxed">
                As a Data Principal under Indian data protection law, you have the following rights:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-xl border border-[#d9e2f1] bg-white">
                  <h3 className="font-semibold text-[#0b1326] mb-1">Right to Access Information</h3>
                  <p className="text-sm text-[#374662]">
                    Request a summary of personal data held about you and processing activities undertaken.
                  </p>
                </div>
                <div className="p-5 rounded-xl border border-[#d9e2f1] bg-white">
                  <h3 className="font-semibold text-[#0b1326] mb-1">Right to Correction &amp; Erasure</h3>
                  <p className="text-sm text-[#374662]">
                    Request correction of outdated or inaccurate data, completion of incomplete data, or deletion of data no longer required.
                  </p>
                </div>
                <div className="p-5 rounded-xl border border-[#d9e2f1] bg-white">
                  <h3 className="font-semibold text-[#0b1326] mb-1">Right of Grievance Redressal</h3>
                  <p className="text-sm text-[#374662]">
                    Raise inquiries or grievances regarding data handling with our Data Protection / Grievance Officer.
                  </p>
                </div>
                <div className="p-5 rounded-xl border border-[#d9e2f1] bg-white">
                  <h3 className="font-semibold text-[#0b1326] mb-1">Right to Nominate</h3>
                  <p className="text-sm text-[#374662]">
                    Nominate an individual to exercise your data principal rights in the event of incapacity.
                  </p>
                </div>
              </div>
            </section>

            {/* Section: Grievance Officer & Contact */}
            <section className="space-y-4 pt-4 border-t border-[#d9e2f1]">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#0b1326] tracking-tight font-display">
                Contact &amp; Grievance Redressal
              </h2>
              <p className="text-[#374662] leading-relaxed">
                For any questions, requests to exercise your rights, or data protection grievances, please contact our team:
              </p>
              <div className="p-6 bg-white rounded-xl border border-[#bfcee9]">
                <p className="text-sm md:text-base text-[#0b1326] leading-relaxed">
                  <strong>Data Protection &amp; Grievance Officer</strong><br />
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
