import type { Status } from "@/lib/dpdpa/types";
export const BRAND = {
    company: "PineBrook Technologies",
    tagline: "Data Protection Advisory",
    logo: "/pinebrook_logo.png",
    reportTitle: "DPDPA Compliance Gap Assessment Report",
    scoreName: "DPDPA Compliance Score",
    scorecard: "DPDPA Compliance Scorecard",
};
export const CONTACT_PLACEHOLDER = {
    email: "[Official email address: to be supplied]",
    phone: "[Official phone number: to be supplied]",
};
export function contactDetails(env: Record<string, string | undefined> = process.env): {
    email: string;
    phone: string;
    placeholder: boolean;
} {
    const email = env.PINEBROOK_CONTACT_EMAIL?.trim() || "";
    const phone = env.PINEBROOK_CONTACT_PHONE?.trim() || "";
    return {
        email: email || CONTACT_PLACEHOLDER.email,
        phone: phone || CONTACT_PLACEHOLDER.phone,
        placeholder: !email || !phone,
    };
}
export const CONTACT = {
    title: "Contact for Remediation",
    body: `${BRAND.company} can help you close the gaps in this report. Our team can review the ` +
        "findings with you, evaluate the items that need your confirmation, draft notice and consent " +
        "wording, and support your legal, website and IT teams while the fixes are put in place. " +
        "When you are ready, we can re-assess your website to confirm the changes.",
    cta: "Please contact us to discuss remediation, further evaluation or implementation support.",
};
export function reportId(scanId: string): string {
    const m = scanId.match(/^(\d{8})_(\d{6})/);
    return `PBT-DPDP-${m ? `${m[1]}-${m[2]}` : scanId.toUpperCase()}`;
}
export function assessmentDate(scanId: string, scannedAt: string): string {
    const m = scanId.match(/^(\d{4})(\d{2})(\d{2})_/);
    return m ? `${m[1]}-${m[2]}-${m[3]}` : scannedAt.slice(0, 10);
}
export const CUSTOMER_STATUS: Record<Status, {
    label: string;
    meaning: string;
}> = {
    PASS: { label: "Compliant", meaning: "The requirement is in place on your website." },
    GAP: { label: "Not compliant", meaning: "The requirement is not in place on your website yet." },
    UNCLEAR: {
        label: "Not evident on website",
        meaning: "We could not see this on the pages we visited, so it does not add to the score.",
    },
    NOT_ASSESSABLE: {
        label: "To be discussed before evaluation",
        meaning: "This depends on your internal processes or on pages we could not reach. We will evaluate it with you.",
    },
    INFO: { label: "Observation", meaning: "For your information. Not applicable to score." },
};
export const NOT_SCORED = {
    label: "Not applicable",
    domainLabel: "Not applicable",
    meaning: "Not applicable to your website today, so it is left out of the score.",
};
export const CONTROL_WEIGHTS: Record<string, number> = {
    "C-01": 5.25,
    "C-02": 5.25,
    "C-03": 5.25,
    "C-04": 3.5,
    "C-05": 5.25,
    "C-06": 3.5,
    "C-07": 3.5,
    "C-08": 3.5,
    "N-01": 5.36,
    "N-02": 3.57,
    "N-03": 3.57,
    "N-04": 3.57,
    "N-05": 5.36,
    "N-06": 1.79,
    "N-07": 1.79,
    "G-01": 5.63,
    "G-02": 5.63,
    "G-03": 3.75,
    "R-01": 11.25,
    "R-02": 3.75,
    "K-01": 5.0,
    "K-02": 5.0,
    "I-01": 0.0,
    "I-02": 0.0,
    "E-01": 0.0,
};
export function getControlWeight(controlId: string, apiWeights?: Record<string, number>, categoryWeight?: number | null, totalControlsInCategory?: number): number {
    if (apiWeights && apiWeights[controlId] !== undefined) {
        return apiWeights[controlId];
    }
    if (CONTROL_WEIGHTS[controlId] !== undefined) {
        return CONTROL_WEIGHTS[controlId];
    }
    if (categoryWeight && totalControlsInCategory && totalControlsInCategory > 0) {
        return Number((categoryWeight / totalControlsInCategory).toFixed(2));
    }
    return 0;
}
export const BAND_SCALE = [
    { name: "Low Compliance", range: "0–40" },
    { name: "Partially Compliant", range: "41–75" },
    { name: "Largely Compliant", range: "76–99" },
    { name: "Full Compliance", range: "100" },
] as const;
export function bandTone(band: string): "gap" | "caution" | "pass" | "neutral" {
    if (band === "Low Compliance")
        return "gap";
    if (band === "Partially Compliant")
        return "caution";
    if (band === "Largely Compliant" || band === "Full Compliance")
        return "pass";
    return "neutral";
}
export const INTRO = (site: string, deadline: string) => `${BRAND.company} reviewed the public website of ${site} against the website-related ` +
    `requirements of India's Digital Personal Data Protection Act, 2023 (DPDPA) and the DPDP ` +
    `Rules, 2025. This report explains, in plain language, what is already compliant, what is ` +
    `not compliant, and what needs your intervention before we can evaluate your DPDPA ` +
    `readiness. The Rules' main obligations apply from ${deadline}.`;
export const SAFE_ASSESSMENT = {
    title: "A safe and non-disruptive assessment",
    body: "We looked only at the public pages of your website, the way an ordinary visitor would. " +
        "The assessment was read-only and non-intrusive: we did not log in, submit any forms or " +
        "enter any data, and we ran no security or load testing. Your website and its users were " +
        "not affected in any way.",
};
export const ABOUT = {
    title: "About this assessment",
    what: (site: string, policyHost: string | null) => policyHost && policyHost !== site
        ? `Public pages of ${site} and its linked privacy notice (hosted on ${policyHost}).`
        : `Public pages of ${site} and its linked privacy notice.`,
    how: "We visited the website 3 times as a new visitor from India: once without making a cookie " +
        "choice, once after accepting cookies and once after rejecting them. We then read the " +
        "privacy notice and contact pages.",
    notCovered: "Internal systems, databases, contracts, staff processes and backend security. Where these " +
        "matter, they are listed under the findings that need your confirmation.",
};
export const SCORE_EXPLAINED = (score: number, band: string, notScored: number) => `Your ${BRAND.scoreName} is ${score}/100: ${band}. It shows how many of the requirements we ` +
    `could assess from your website are compliant, with high-priority requirements counting more.` +
    (notScored > 0
        ? ` ${notScored} ${notScored === 1 ? "requirement is" : "requirements are"} not included ` +
            `yet, because ${notScored === 1 ? "it" : "they"} could not be evaluated from the website ` +
            `alone or ${notScored === 1 ? "does" : "do"} not apply today.`
        : "");
export const SCORE_METHOD = (weights: string[]) => `Each domain carries a fixed number of points out of 100: ${listOf(weights)}. Domains that ` +
    "are not applicable or could not be scored are left out, and your score is the share of the " +
    "remaining points that your website earned.";
export const NO_SCORE = "We could not give a score: too few requirements could be evaluated from the website. Our " +
    "team will work through the open items with you so that a score can be given.";
export const BAND_MEANING: Record<string, string> = {
    "Full Compliance": "Every requirement we could assess is in place. Keep them that way.",
    "Largely Compliant": "Most of what we could assess is in place. Close the remaining items and confirm the rest with us.",
    "Partially Compliant": "Some requirements are in place, but there are gaps to close before the Rules apply. Start with the high-priority items in the Remediation Plan.",
    "Low Compliance": "Several important requirements are not visible on your website yet. Start with the high-priority items in the Remediation Plan.",
    "Not assessable": NO_SCORE,
};
export type Domain = {
    name: string;
    reference: string;
    covers: string;
};
export const DOMAIN: Record<string, Domain> = {
    consent_trackers: {
        name: "Consent & Cookies",
        reference: "Section 6 · Rule 3",
        covers: "Asking visitors before tracking them, and respecting a refusal.",
    },
    notice: {
        name: "Privacy Notice",
        reference: "Section 5 · Rule 3",
        covers: "A clear notice of what data you collect, why, and how users can act on it.",
    },
    contact_grievance: {
        name: "Grievance Redressal",
        reference: "Sections 8(9), 8(10), 13 · Rule 14(3)",
        covers: "A published contact and a process for handling complaints.",
    },
    rights: {
        name: "Your Users' Rights",
        reference: "Sections 11–14 · Rule 14",
        covers: "How users can see, correct or delete their data, or nominate someone.",
    },
    children: {
        name: "Children's Data",
        reference: "Section 9 · Rule 10",
        covers: "A parent's consent before collecting data from anyone under 18.",
    },
    informational: {
        name: "Website Security",
        reference: "Section 8(5) · Rule 6",
        covers: "Secure connections and the outside services your website contacts.",
    },
    retention: {
        name: "Data Retention",
        reference: "Section 8(7) · Rule 8",
        covers: "Keeping personal data only as long as it is needed.",
    },
};
export const DOMAIN_INTRO = (site: string, count: number) => `DPDPA obligations for websites fall into ${count} domains. For each one, the table below ` +
    `shows how ${site} performs: the domain's weight in the overall score, the points earned, and ` +
    `the result for every requirement in it. Website Security and Data Retention are observations ` +
    `for your information and carry no points.`;
export const DOMAIN_WEIGHT_NOTE = "Weight is each requirement's share of the overall score. Each compliant requirement adds its " +
    "weight to the domain's score. Requirements that do not apply or could not be evaluated are " +
    "marked Not applicable and do not add to the score.";
export const CONSENT_NOT_APPLICABLE = "We found no tracking tools, such as analytics or advertising services, in our three visits. " +
    "The consent requirements below therefore do not apply to your website today and are not " +
    "applicable: this domain neither adds nor removes points. They become applicable as soon as you " +
    "add tracking technologies, and we will evaluate them then.";
export const CONSENT_NOT_APPLICABLE_SHORT = "No tracking tools were found in our three visits, so these requirements do not apply today " +
    "and are not applicable. They apply as soon as you add analytics or advertising tools.";
export const CONSENT_LEFT_OUT_SHORT = "Not applicable in this assessment: no tracking was seen before visitors chose. Tracking tools " +
    "were seen after that choice, so these requirements apply and will be evaluated next time.";
export const CONSENT_LEFT_OUT = "This assessment treated the consent requirements as not applicable, because no tracking was seen before " +
    "visitors made a cookie choice. Tracking tools were seen after that choice, so under our " +
    "current method these requirements apply to your website. They are shown as not applicable here " +
    "and will be evaluated in your next assessment.";
export type Team = "Legal Team" | "Website Team" | "IT Support Team";
export const TEAMS: readonly Team[] = ["Legal Team", "Website Team", "IT Support Team"];
export function owners(lead: Team): string {
    return [lead, ...TEAMS.filter((t) => t !== lead)].join(", ");
}
export type CheckCopy = {
    title: string;
    issue: string;
    why?: string;
    todo: string;
    action?: string;
    sample?: string;
    lead: Team;
    recommendation?: string;
    confirm: string;
    ifTracking?: string;
    strength: string;
    caveat?: string;
    hideFinding?: boolean;
};
export const CHECK: Record<string, CheckCopy> = {
    "C-01": {
        action: "Hold back analytics and advertising tools until visitors agree",
        title: "No tracking before visitors agree",
        issue: "Analytics or advertising tools start collecting data before the visitor has agreed.",
        why: "Under the Act, personal data can be used only after the visitor gives free and informed consent.",
        todo: "Set up your tag manager or consent tool so analytics and advertising tags stay off until the visitor clicks Accept.",
        lead: "Website Team",
        confirm: "During our visits, PineBrook Technologies could not confirm whether tracking tools wait for the visitor's agreement on every page. Some pages, such as logged-in areas, may not be publicly accessible. Our team will review those pages with you and confirm that no analytics or advertising tools start before visitors agree.",
        ifTracking: "Analytics and advertising tools must stay off until the visitor agrees.",
        strength: "No tracking tools start before visitors agree.",
    },
    "C-02": {
        action: "Stop tracking when visitors reject cookies",
        title: "Visitors who say no are not tracked",
        issue: "Tracking tools still run after a visitor rejects cookies.",
        why: "A refusal must be respected: tracking after a “no” means data is used without consent.",
        todo: "Make every analytics and advertising tag check the visitor's choice and stop as soon as they reject. Remove cookies already set.",
        lead: "Website Team",
        confirm: "We could not test what happens after a visitor rejects cookies, for example because no Reject option was offered during our visits. Our team will review your cookie set-up with you and confirm that rejecting stops every tracking tool.",
        ifTracking: "When a visitor rejects cookies, every tracking tool must stop.",
        strength: "Tracking stops when a visitor rejects cookies.",
    },
    "C-03": {
        action: "Add a consent banner before tracking tools run",
        title: "Consent banner when tracking tools are used",
        issue: "Tracking tools run on your website, but no banner asks visitors to agree first.",
        why: "Without a consent request, data collected by tracking tools has no valid consent behind it.",
        todo: "Add a consent banner that explains each purpose, makes rejecting as easy as accepting, and holds back tracking tools until the visitor agrees.",
        lead: "Legal Team",
        confirm: "We could not tell from our visits whether your website asks visitors for consent before tracking tools run. Our team will review your cookie set-up with you and confirm that a consent banner appears wherever tracking tools are used.",
        ifTracking: "A consent banner must ask visitors before any tracking tool runs.",
        strength: "A consent banner asks visitors before tracking tools run.",
    },
    "C-04": {
        title: "Reject button beside Accept",
        issue: "The cookie banner has no Reject option on its first screen, so refusing is harder than accepting.",
        why: "Consent is only free when saying no is as straightforward as saying yes.",
        todo: "Put a “Reject all” button beside “Accept all” on the first screen of the banner.",
        lead: "Website Team",
        recommendation: "We recommend this so that refusing is as easy as agreeing. The Act does not set rules on button placement; please confirm with your legal counsel.",
        confirm: "We could not check during our visits whether visitors are offered a Reject option beside Accept, for example because no cookie banner was shown. Our team will review your consent set-up with you and confirm that refusing is as easy as accepting.",
        ifTracking: "The banner should offer “Reject all” beside “Accept all” on its first screen.",
        strength: "Visitors can reject cookies as easily as they accept them.",
    },
    "C-05": {
        title: "No pre-ticked consent boxes",
        issue: "Some optional consent boxes are ticked before the visitor chooses.",
        why: "A pre-ticked box is not a clear choice by the visitor, so it does not count as consent.",
        todo: "Leave every optional consent box unticked until the visitor ticks it.",
        lead: "Website Team",
        confirm: "We did not find optional consent boxes on the pages we visited, but your sign-up or checkout pages may have some that are not publicly accessible. Our team will review them with you and confirm that optional boxes start unticked.",
        ifTracking: "Optional consent boxes must start unticked.",
        strength: "Optional consent boxes start unticked.",
    },
    "C-06": {
        title: "A separate choice for each purpose",
        issue: "Visitors can only accept everything at once.",
        why: "Consent must be specific to each purpose; one bundled “yes” does not meet that test.",
        todo: "Let visitors agree separately to analytics, advertising and personalisation.",
        lead: "Website Team",
        confirm: "We could not find detailed cookie settings during our visits. Our team will review your consent set-up with you and confirm that visitors can agree to each purpose, such as analytics or advertising, separately.",
        ifTracking: "Visitors must be able to agree to each purpose, such as analytics or advertising, separately.",
        strength: "Visitors can choose each purpose separately.",
    },
    "C-07": {
        title: "An easy way to change or withdraw consent",
        issue: "Once visitors agree, there is no visible way to change their mind.",
        why: "Users have the right to withdraw consent as easily as they gave it.",
        todo: "Add a “Cookie settings” or “Manage consent” link in the footer of every page.",
        lead: "Website Team",
        confirm: "We did not see consent being collected on the pages we visited, so we could not check how visitors withdraw it. If consent is collected elsewhere, for example in newsletter or account forms, our team will review those with you and confirm that withdrawing consent is as easy as giving it.",
        ifTracking: "Visitors must have a visible way, such as a “Cookie settings” link, to change or withdraw consent at any time.",
        strength: "Visitors can change or withdraw their consent at any time.",
    },
    "C-08": {
        title: "Consent request links to the privacy notice",
        issue: "The consent banner does not link to the privacy notice or give a contact for questions.",
        why: "Visitors need to know what they are agreeing to and whom to ask.",
        todo: "Add a link to the privacy notice and a contact email inside the banner.",
        sample: "We use cookies for analytics and advertising. Read our Privacy Notice [link] or write to privacy@yourcompany.com with any questions.",
        lead: "Website Team",
        confirm: "We could not read a full consent request during our visits. Our team will review your consent wording with you and confirm that it links to your privacy notice and gives a contact for questions.",
        ifTracking: "The consent request must link to your privacy notice and give a contact for questions.",
        strength: "The consent request links to the privacy notice and gives a contact.",
    },
    "N-01": {
        action: "Publish a privacy notice and link it from every page",
        title: "Privacy notice published",
        issue: "We could not find a privacy notice on your website.",
        why: "The Act requires you to give users a notice before or when you ask for their data.",
        todo: "Publish a privacy notice on its own page and link to it from the footer of every page.",
        lead: "Legal Team",
        confirm: "PineBrook Technologies could not reliably locate or read your privacy notice from the public pages we visited. Our team will confirm with you where the notice is published and check that every page links to it.",
        strength: "Your privacy notice is published and easy to reach.",
    },
    "N-02": {
        title: "Privacy notice linked where data is collected",
        issue: "Forms that ask for personal data do not link to the privacy notice.",
        why: "Users should be able to see the notice at the moment they hand over their data.",
        todo: "Add a link to the privacy notice beside every form that asks for personal data, for example next to the submit button.",
        sample: "By submitting this form, you agree to our Privacy Notice [link].",
        lead: "Website Team",
        confirm: "During our assessment, PineBrook Technologies did not find any forms collecting personal data on the pages we visited. However, your website may have additional sign-up, enquiry or checkout forms that are not publicly accessible. Our team will help review these forms with you and verify that the privacy notice is properly linked wherever personal data is collected.",
        strength: "Forms that collect personal data link to the privacy notice.",
    },
    "N-03": {
        action: "List the kinds of personal data you collect in the notice",
        title: "Notice lists the data you collect",
        issue: "The privacy notice does not list the kinds of personal data you collect.",
        why: "The Rules require the notice to itemise the personal data you collect.",
        todo: "List each kind of personal data you collect, for example name and contact details, payment details and device information.",
        lead: "Legal Team",
        confirm: "We could not clearly read which kinds of personal data your privacy notice lists. Our team will review the notice with you and confirm that it names every kind of personal data you collect.",
        strength: "Your notice lists the kinds of personal data you collect.",
        caveat: "Keep this list up to date when you start collecting something new.",
    },
    "N-04": {
        action: "State what each kind of data is used for",
        title: "Notice explains why data is used",
        issue: "The privacy notice does not say clearly what each kind of data is used for.",
        why: "Users can only give informed consent if they know what each piece of data is used for.",
        todo: "Next to each kind of data, say what you use it for, in specific terms.",
        lead: "Legal Team",
        confirm: "We could not clearly match each kind of data in your privacy notice to a purpose. Our team will review the notice with you and confirm that each purpose is stated in specific terms.",
        strength: "Your notice explains what the data is used for.",
    },
    "N-05": {
        action: "Explain how users can withdraw consent and complain to the Data Protection Board",
        title: "Notice explains how to withdraw consent, use rights and complain",
        issue: "The privacy notice does not clearly tell users how to withdraw consent, how to use their rights, or that they can complain to the Data Protection Board of India.",
        why: "The notice must give users these routes so they can act on their data.",
        todo: "Add a short section that gives a channel (email, form or account setting) for withdrawing consent and for rights requests, and tells users they can complain to the Data Protection Board of India.",
        sample: "You can withdraw your consent at any time by emailing privacy@yourcompany.com. You can also use this address to ask to see, correct or delete your personal data. If you're not satisfied with our response, you can complain to the Data Protection Board of India.",
        lead: "Legal Team",
        confirm: "We could not confirm from your notice how users withdraw consent, use their rights or complain to the Data Protection Board of India. Our team will review the notice with you and help fill any gaps.",
        strength: "Your notice explains how to withdraw consent, use rights and complain to the Data Protection Board.",
    },
    "N-06": {
        title: "Privacy notice in an Indian language",
        issue: "The privacy notice is available in English, but not in any Indian language listed in the Constitution.",
        why: "Users may need to read the notice in a language other than English.",
        todo: "Publish a translated version of the notice and add a language selector on the notice page.",
        lead: "Legal Team",
        recommendation: "We recommend offering the privacy notice in at least one Indian language (e.g. Hindi), chosen by the regions you serve. Please confirm with your legal counsel.",
        confirm: "We could not confirm which languages your privacy notice is offered in. Our team will check this with you and advise on an Indian-language version that suits your users.",
        strength: "Your privacy notice is offered in English and in an Indian language.",
        hideFinding: true,
    },
    "N-07": {
        action: "Publish the privacy notice as its own document",
        title: "Notice can be read on its own",
        issue: "The privacy notice is part of, or depends on, your Terms and Conditions, so it cannot be read on its own.",
        why: "The Rules require a notice that can be understood without other documents.",
        todo: "Publish the notice as its own page and explain every term it uses inside the notice itself.",
        lead: "Legal Team",
        confirm: "We could not confirm whether your privacy notice stands on its own or depends on your Terms and Conditions. Our team will review both documents with you.",
        strength: "Your privacy notice can be read on its own, without the Terms.",
    },
    "G-01": {
        action: "Publish a contact for privacy questions",
        title: "Privacy contact published",
        issue: "No contact person for privacy questions is published.",
        why: "Users need a named contact who can answer questions about their personal data.",
        todo: "Publish the name or role, and the email address, of the person who answers privacy questions.",
        sample: "Grievance Officer: [Name], [Designation]. Email: grievance@yourcompany.com",
        lead: "Legal Team",
        confirm: "We did not find a published contact for privacy questions on the pages we visited; it may appear on pages we could not reach. Our team will confirm with you who handles privacy questions and help publish their details where users can find them.",
        strength: "A contact for privacy questions is published.",
        caveat: "If your organisation is notified as a Significant Data Fiduciary, it must also appoint a named Data Protection Officer based in India.",
    },
    "G-02": {
        action: "Publish a complaint-handling process",
        title: "Complaint-handling process published",
        issue: "Your website does not describe how complaints about personal data are handled.",
        why: "The Act gives users the right to an accessible way to raise a grievance.",
        todo: "Publish how users can raise a complaint, who handles it, and what happens next.",
        sample: "To raise a complaint about how we handle your personal data, email grievance@yourcompany.com with your name and details of the issue. We will acknowledge it within 2 working days and respond within 30 days.",
        lead: "Legal Team",
        confirm: "We could not find a description of how complaints about personal data are handled on the pages we visited. Our team will review your complaint process with you and help publish it in plain words.",
        strength: "Your complaint-handling process is published.",
    },
    "G-03": {
        action: "State how quickly you answer complaints (at most 90 days)",
        title: "Response time for complaints stated",
        issue: "No time limit for answering complaints is published.",
        why: "The Rules require complaints to be answered within a stated period of no more than 90 days.",
        todo: "State how quickly you answer complaints, for example within 30 days, and never more than 90 days.",
        sample: "We will respond to your complaint within 30 days of receiving it.",
        lead: "Legal Team",
        confirm: "We could not find a stated response time for complaints. Our team will agree with you the time you commit to (no more than 90 days) and help publish it.",
        strength: "You state how quickly complaints are answered.",
    },
    "R-01": {
        action: "Tell users how to see, correct or delete their data",
        title: "Users can ask to see, correct or delete their data",
        issue: "Users are not told how to ask to see, correct or delete their personal data.",
        why: "Users have the right to access, correct and erase their data, and need to know how to ask.",
        todo: "Publish an email address, web form or account setting for these requests.",
        sample: "To see, correct or delete the personal data we hold about you, email privacy@yourcompany.com.",
        lead: "Legal Team",
        confirm: "We could not confirm how users can ask to see, correct or delete their data. Our team will review your request channels with you, such as an email address, web form or account setting, and help publish them.",
        strength: "Users are told how to see, correct or delete their data.",
        caveat: "Make sure requests sent this way are answered within the time you state.",
    },
    "R-02": {
        action: "Explain how users can nominate someone to act for them",
        title: "Right to nominate someone",
        issue: "The notice does not mention that users can nominate someone to act for them if they die or can no longer act.",
        why: "The Act lets users nominate another person, and the notice should say how.",
        todo: "Add this right to the rights section of the notice, with how to register a nominee.",
        sample: "You can nominate another person to exercise your rights if you die or are unable to do so. To register a nominee, email privacy@yourcompany.com with their name and contact details.",
        lead: "Legal Team",
        confirm: "We could not confirm whether your notice explains how users can nominate someone to act for them. Our team will review this with you and suggest wording.",
        strength: "Your notice explains how users can nominate someone.",
    },
    "K-01": {
        action: "Collect a parent's verified consent for users under 18",
        title: "Parental consent for users under 18",
        issue: "Personal data from users under 18 is collected without a parent's verified consent.",
        why: "The Act requires verifiable consent from a parent before a child's data is processed.",
        todo: "Ask users their age at sign-up. For anyone under 18, collect and verify a parent's consent before collecting their data.",
        lead: "Legal Team",
        confirm: "During our assessment, PineBrook Technologies found no pages or forms aimed at children. Children may still use your services, for example through sign-up forms that are not publicly accessible. Our team will discuss with you whether you collect personal data from anyone under 18 and, if so, help set up a verifiable parental consent process.",
        strength: "A parent's consent is collected before data from under-18 users.",
    },
    "K-02": {
        action: "Remove tracking and targeted ads from pages aimed at children",
        title: "No tracking or targeted ads aimed at children",
        issue: "Pages aimed at children run tracking or targeted advertising.",
        why: "The Act does not allow tracking, behavioural monitoring or targeted advertising aimed at children.",
        todo: "Remove advertising, marketing and behavioural tracking tools from pages aimed at children.",
        lead: "Website Team",
        confirm: "We found no pages aimed at children on the parts of your website we visited. Our team will confirm with you whether any part of your website is aimed at children and, if so, check that it carries no tracking or targeted advertising.",
        strength: "Pages aimed at children carry no tracking or targeted ads.",
    },
    "I-01": {
        title: "Secure connection (HTTPS)",
        issue: "",
        todo: "Serve every page over HTTPS and redirect plain HTTP to HTTPS.",
        lead: "IT Support Team",
        confirm: "We could not fully check your website's secure connection settings. Our team will review them with your IT support team.",
        strength: "Your website uses a secure connection.",
    },
    "I-02": {
        title: "Outside services contacted",
        issue: "",
        todo: "Keep a list of these services, what they do with visitors' data, and your contract with each.",
        lead: "IT Support Team",
        confirm: "Your website contacts outside services while pages load. Our team will help you list them and confirm that you have a contract with each one that receives visitors' data.",
        strength: "",
    },
    "E-01": {
        title: "How long data is kept",
        issue: "",
        todo: "State how long each kind of data is kept, and that it is deleted when consent is withdrawn.",
        lead: "Legal Team",
        confirm: "Your internal schedule for deleting personal data cannot be seen from the website. Our team will review your retention practices with you and help state them clearly in the notice.",
        strength: "",
    },
};
export function checkCopy(id: string, fallbackTitle: string): CheckCopy {
    return (CHECK[id] ?? {
        title: fallbackTitle,
        issue: "",
        todo: "",
        lead: "Legal Team",
        confirm: "",
        strength: fallbackTitle,
    });
}
export function plainFinding(summary: string): string {
    let s = summary
        .replace(/^Potential gap \((?:high risk|warning)\):\s*/i, "")
        .replace(/\s*\((?:[^()]|\([^()]*\))*\b(?:ss?\.\s*\d|Rule \d)(?:[^()]|\([^()]*\))*\)/g, "")
        .replace(/\bData Principals\b/g, "users")
        .replace(/\bData Principal\b/g, "user")
        .replace(/\bData Fiduciar(y|ies)\b/g, (_, end: string) => end === "y" ? "organisation" : "organisations")
        .replace(/\bEighth Schedule languages?\b/g, (m) => m.endsWith("s") ? "Indian languages" : "Indian language")
        .replace(/\s+\./g, ".")
        .trim();
    if (s && !/[.!?]$/.test(s))
        s += ".";
    return s.charAt(0).toUpperCase() + s.slice(1);
}
export function shortFinding(finding: string): string {
    const colon = finding.indexOf(": ");
    if (colon < 0 || !finding.includes(";"))
        return finding;
    const items = finding
        .slice(colon + 2)
        .replace(/[.]$/, "")
        .split(";")
        .map((i) => i.replace(/\s+at \d+\s?ms\b/g, "").trim())
        .filter(Boolean);
    if (items.length <= 3)
        return finding.replace(/\s+at \d+\s?ms\b/g, "");
    const shown = items.slice(0, 3).join("; ");
    return `${finding.slice(0, colon)}: ${shown}; and ${items.length - 3} more.`;
}
export function issueParagraph(c: CheckCopy, summary: string): string {
    const seen = c.hideFinding ? "" : shortFinding(plainFinding(summary));
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "");
    const repeats = !seen || norm(c.issue).includes(norm(seen)) || norm(seen).includes(norm(c.issue));
    return [c.issue, repeats ? "" : `What we observed: ${seen}`, c.why ?? ""]
        .filter(Boolean)
        .join(" ");
}
export const KEY_FINDINGS_NOTE = "These are the key highlights from this assessment and do not represent every finding. Please " +
    "refer to the domain scorecards and remediation plan for the complete assessment details.";
export const REMEDIATION_INTRO = "This plan lists each issue we found, the recommended fix, its priority and the teams " +
    "responsible. Items are in priority order, highest first. Sample wording is a starting point " +
    "to adapt with your legal counsel.";
export const CONFIRM = {
    title: "Findings That Need Your Confirmation Before Evaluation",
    intro: `${BRAND.company} has completed the assessment of your public website. Some requirements ` +
        "cannot be verified from public pages alone, because they depend on pages we could not " +
        "reach or on how your organisation works internally. They are not counted in your score " +
        "yet. For each one, we explain what we found and how our team will help you evaluate and " +
        "resolve it.",
    later: "These controls are applicable only if you add tracking tools later.",
    laterLeftOut: "Consent requirements not applicable in this assessment",
    laterIntroLeftOut: "These consent requirements were treated as not applicable in this assessment. Tracking tools were seen " +
        "after visitors made a cookie choice, so they apply to your website and will be evaluated in " +
        "your next assessment. Each of the following must be in place:",
    laterIntro: "No tracking tools were found on your website, so these consent requirements do not apply " +
        "today. They become relevant as soon as you add analytics, advertising or other tracking " +
        "technologies. At that point, each of the following must be in place:",
};
export const SCORING_CHANGES: {
    date: string;
    note: string;
}[] = [
    {
        date: "2026-11-09",
        note: "Consent & Cookies is now left out of the score when a website runs no tracking tools, " +
            "instead of counting as fully compliant. A website with no tracking tools no longer gets " +
            "that share of the score for free, so its score is based only on the domains where there " +
            "is something to assess.",
    },
    {
        date: "2026-11-14",
        note: "The requirement to offer a Reject option beside Accept on a cookie banner now carries " +
            "medium priority instead of low, in line with PineBrook's published control weights. This " +
            "affects only websites whose cookie banner was evaluated.",
    },
];
export function listOf(items: string[]): string {
    if (items.length <= 1)
        return items.join("");
    return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
export type RoadmapInput = {
    deadline: string;
    high: string[];
    rest: number;
    toConfirm: number;
};
export const ROADMAP = ({ deadline, high, rest, toConfirm }: RoadmapInput) => [
    {
        when: "Next 30 days",
        title: "Fix the high-priority items",
        body: high.length > 0
            ? `Start with the ${high.length === 1 ? "high-priority item" : `${high.length} high-priority items`} in the Remediation Plan: ${listOf(high.slice(0, 3).map((t) => t.toLowerCase()))}${high.length > 3 ? ", and the rest of that group" : ""}.`
            : "There are no high-priority items. Use this time to start on the remaining items in the Remediation Plan.",
    },
    {
        when: "Next 60 days",
        title: "Evaluate the open findings with us",
        body: toConfirm > 0
            ? `Work with our team on the ${toConfirm === 1 ? "finding" : `${toConfirm} findings`} that ${toConfirm === 1 ? "needs" : "need"} your confirmation, so ${toConfirm === 1 ? "it" : "they"} can be evaluated and added to your score.`
            : "Review with us the internal processes a website assessment cannot see, such as staff access, vendor contracts and data deletion.",
    },
    {
        when: "Next 90 days",
        title: "Close the remaining items and re-assess",
        body: rest > 0
            ? `Complete the ${rest === 1 ? "remaining item of medium or low priority" : `${rest} remaining items of medium or low priority`} in the Remediation Plan, then ask us to re-assess your website to confirm the changes and update your score.`
            : "Ask us to re-assess your website to confirm the changes and update your score.",
    },
    {
        when: `Before ${deadline}`,
        title: "Ready when the Rules apply",
        body: `Have every item in place before the DPDP Rules' main obligations apply on ${deadline}. Re-assess after major website changes, such as adding analytics or a new sign-up form.`,
    },
];
export const DISCLAIMER_FULL = (date: string) => `This assessment was prepared by ${BRAND.company} using information publicly visible on the ` +
    `website on ${date}. It was non-intrusive and reflects a point-in-time view. It is not legal ` +
    `advice or a certification of compliance. Please review the findings with your legal counsel.`;
export const GLOSSARY: {
    term: string;
    meaning: string;
}[] = [
    {
        term: "DPDP Act / DPDPA",
        meaning: "India's Digital Personal Data Protection Act, 2023.",
    },
    {
        term: "DPDP Rules",
        meaning: "The Digital Personal Data Protection Rules, 2025, which set out how the Act applies.",
    },
    { term: "Compliant", meaning: CUSTOMER_STATUS.PASS.meaning },
    { term: "Not compliant", meaning: CUSTOMER_STATUS.GAP.meaning },
    { term: "Not evident on website", meaning: CUSTOMER_STATUS.UNCLEAR.meaning },
    { term: "To be discussed before evaluation", meaning: CUSTOMER_STATUS.NOT_ASSESSABLE.meaning },
    { term: "Not applicable", meaning: NOT_SCORED.meaning },
    {
        term: "Data Principal",
        meaning: "The person the personal data is about. In this report: your users.",
    },
    {
        term: "Data Fiduciary",
        meaning: "The organisation that decides why and how personal data is used. In this report: your organisation.",
    },
    {
        term: "Significant Data Fiduciary",
        meaning: "An organisation the Government names as handling large volumes or sensitive data. It has extra duties, such as appointing a Data Protection Officer based in India.",
    },
    {
        term: "Data Protection Board of India",
        meaning: "The authority set up under the Act that hears complaints from users.",
    },
    {
        term: "Indian languages",
        meaning: "The 22 languages listed in the Eighth Schedule to the Constitution of India.",
    },
    {
        term: "Tracking tools",
        meaning: "Analytics, advertising and similar services that follow what visitors do on a website.",
    },
];
