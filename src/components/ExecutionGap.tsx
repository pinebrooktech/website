"use client";
import { ConsentNotice } from "./ConsentNotice";

import { useState, useRef } from "react";
import { CreditCard, RefreshCw, Scale, Network, Shield, Settings, EyeOff, Users, GitMerge, Loader2, CheckCircle2 } from "lucide-react";
import { Band, Button, Card, Dialog, Input, SectionHeading, Select } from "./ui";
import { Reveal } from "./Reveal";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

interface ChallengeCard {
  icon: React.ComponentType<any>;
  title: string;
  description: string;
  solution: string;
}

const cards: ChallengeCard[] = [
  {
    icon: CreditCard,
    title: "High IT Costs",
    description: "Lower IT costs. Higher operational efficiency. Predictable IT spending",
    solution: "Vendor consolidation, cloud optimization audits, and direct regional capability center placement to reduce operational overhead by up to 40%."
  },
  {
    icon: RefreshCw,
    title: "Manual Processes",
    description: "Turn manual effort into business value through intelligent automation.",
    solution: "Custom operational scripts, secure local LLM processing pipelines, and structured workflow automations that return hours of productivity to your core team."
  },
  {
    icon: Scale,
    title: "Poor Governance",
    description: "Greater visibility across vendors, projects, and operations—without the complexity",
    solution: "Establishing unified ITIL governance frameworks, hourly dashboard check-ins, and dedicated project managers to secure strict SLA compliance."
  },
  {
    icon: Network,
    title: "Disconnected Systems",
    description: "Real-time information. Faster decisions. Better business outcomes.",
    solution: "API middleware integration, secure data bridging, and real-time database synchronization to automate information flow across your tools."
  },
  {
    icon: Shield,
    title: "Technology Debt",
    description: "Modern technology. Faster innovation. Lower maintenance",
    solution: "Strategic codebase refactoring, modular containerization (Docker/Kubernetes), and systematic technology upgrades with zero-downtime cutovers."
  },
  {
    icon: Settings,
    title: "Lack of Automation",
    description: "Automate processes. Accelerate growth.",
    solution: "Implementing automated testing, automated CI/CD code deployments, and programmatic cloud resource scaling to support business growth without staff bloat."
  },
  {
    icon: EyeOff,
    title: "Limited Visibility",
    description: "Real-time insights. Smarter decisions. Greater control.",
    solution: "Building real-time dashboard telemetry, unified log indexing, and customized automated executive reporting systems."
  },
  {
    icon: Users,
    title: "Talent Constraints",
    description: "Skilled talent. Faster delivery. Greater continuity.",
    solution: "Sourcing dedicated developers from our Uttarakhand university pipeline, providing local stability and preventing high city-center turnover rates."
  },
  {
    icon: GitMerge,
    title: "Execution Bottlenecks",
    description: "Move from planning to measurable business outcomes",
    solution: "Embedded technical architects, agile delivery leads, and structured daily checkpoints to turn strategy into operating reality."
  }
];

export function ExecutionGap() {
  const [selectedChallenge, setSelectedChallenge] = useState<ChallengeCard | null>(null);
  // The dialog keeps the last card's text while it closes.
  const lastChallenge = useRef<ChallengeCard | null>(null);
  if (selectedChallenge) lastChallenge.current = selectedChallenge;
  const shown = selectedChallenge ?? lastChallenge.current;

  // Inquiry form state
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [phoneExtension, setPhoneExtension] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [location, setLocation] = useState("");

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Input refs for focus traversal
  const lastNameRef = useRef<HTMLInputElement>(null);
  const companyNameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  const handleInputKeyDown = (e: React.KeyboardEvent, nextRef: React.RefObject<HTMLInputElement | HTMLButtonElement | null>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      nextRef.current?.focus();
    }
  };

  const closeDialog = () => {
    setSelectedChallenge(null);
    setStatus("idle");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) { setConsentError(true); return; }
    if (!firstname.trim() || !companyName.trim() || !phoneExtension || !phoneNumber.trim()) {
      setErrorMessage("First Name, Company, and Phone Number are required.");
      setStatus("error");
      return;
    }

    if (firstname.trim().length < 2) {
      setErrorMessage("First name must be at least 2 characters.");
      setStatus("error");
      return;
    }

    if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
      setErrorMessage("Please enter a valid email address.");
      setStatus("error");
      return;
    }

    const phoneDigits = phoneNumber.replace(/\D/g, "");
    if (phoneDigits.length < 6 || phoneDigits.length > 15) {
      setErrorMessage("Phone number must be between 6 and 15 digits.");
      setStatus("error");
      return;
    }

    if (phoneExtension === "+91" && (phoneDigits.length !== 10 || !/^[6-9]/.test(phoneDigits))) {
      setErrorMessage("Invalid format for India (10 digits starting with 6-9).");
      setStatus("error");
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("/api/inquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstname,
          lastname,
          email,
          phoneExtension,
          phoneNumber,
          companyName,
          location,
          topic: selectedChallenge?.title ?? "",
          form: "solution",
          page: window.location.pathname,
          consent: true,
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus("success");
        // Reset form
        setFirstname("");
        setLastname("");
        setEmail("");
        setPhoneNumber("");
        setCompanyName("");
        setLocation("");
      } else {
        setErrorMessage(data.message || "Submission failed. Please try again.");
        setStatus("error");
      }
    } catch (err) {
      setErrorMessage("Network error. Please check your connection.");
      setStatus("error");
    }
  };

  return (
    <Band tone="alt" id="solutions" className="overflow-hidden">
      <Reveal>
        <SectionHeading
          align="center"
          title="Great strategies need"
          accent="great execution."
          lead="Most organisations have the strategic vision to scale, but falter at operational reality. PineBrook turns strategy into results through technology, modernisation and operational excellence."
          className="max-w-[56rem]"
        />
      </Reveal>

      <ul className="mx-0 mt-16 mb-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Reveal as="li" key={card.title} delay={index * 0.05} className="flex">
              <Card
                as="button"
                type="button"
                interactive
                onClick={() => setSelectedChallenge(card)}
                aria-haspopup="dialog"
                className="flex min-h-[168px] w-full cursor-pointer md:min-h-[200px] flex-col items-start justify-between gap-6 text-left"
              >
                <span className="flex flex-col items-start gap-4">
                  <Icon className="h-8 w-8 text-primary" strokeWidth={1.5} aria-hidden="true" />
                  <span className="font-display text-xl font-semibold leading-snug text-ink">{card.title}</span>
                </span>
                <span className="text-sm font-medium text-link">Explore the solution &rarr;</span>
              </Card>
            </Reveal>
          );
        })}
      </ul>

      <Dialog
        open={selectedChallenge !== null}
        onClose={closeDialog}
        title={shown?.title ?? ""}
        description={shown?.description}
      >
        {shown && status === "success" ? (
          <div className="flex flex-col items-center py-6 text-center">
            <CheckCircle2 className="mb-4 h-12 w-12 text-ok" aria-hidden="true" />
            <h3 className="m-0 mb-2 font-display text-lg font-semibold text-ink">Inquiry saved</h3>
            <p className="m-0 text-sm leading-relaxed text-text-muted" role="status">
              Your details for <strong>{shown.title}</strong> have been logged. We will be in touch shortly.
            </p>
            <Button variant="secondary" className="mt-6" onClick={closeDialog}>
              Done
            </Button>
          </div>
        ) : shown ? (
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="m-0 mb-2 font-display text-base font-semibold text-ink">How we solve it</h3>
              <p className="m-0 text-sm leading-relaxed text-text">{shown.solution}</p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 border-t border-rule pt-6">
              <h3 className="m-0 font-display text-base font-semibold text-ink">Take this forward</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input label="First name" required value={firstname} onChange={(e) => setFirstname(e.target.value)} onKeyDown={(e) => handleInputKeyDown(e, lastNameRef)} placeholder="First name" autoComplete="given-name" />
                <Input ref={lastNameRef} label="Last name" value={lastname} onChange={(e) => setLastname(e.target.value)} onKeyDown={(e) => handleInputKeyDown(e, companyNameRef)} placeholder="Last name" autoComplete="family-name" />
              </div>
              <Input ref={companyNameRef} label="Company name" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} onKeyDown={(e) => handleInputKeyDown(e, phoneRef)} placeholder="Company name" autoComplete="organization" />
              <div className="grid grid-cols-[7.5rem_1fr] gap-4">
                <Select label="Ext" required value={phoneExtension} onChange={(e) => setPhoneExtension(e.target.value)}>
                  <option value="+91">IN (+91)</option>
                  <option value="+1">US (+1)</option>
                  <option value="+44">UK (+44)</option>
                  <option value="+61">AU (+61)</option>
                  <option value="+65">SG (+65)</option>
                  <option value="+971">AE (+971)</option>
                </Select>
                <Input ref={phoneRef} label="Phone number" required type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9\s\-()]/g, ""))} onKeyDown={(e) => handleInputKeyDown(e, emailRef)} placeholder="Phone number" autoComplete="tel-national" />
              </div>
              <Input ref={emailRef} label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => handleInputKeyDown(e, locationRef)} placeholder="you@company.com" autoComplete="email" />
              <Input ref={locationRef} label="Location" value={location} onChange={(e) => setLocation(e.target.value)} onKeyDown={(e) => handleInputKeyDown(e, submitButtonRef)} placeholder="e.g. London, UK" />

              <ConsentNotice id="gap-consent" tone="light" checked={consent} onChange={(v) => { setConsent(v); if (v) setConsentError(false); }} error={consentError} />

              {status === "error" && (
                <p className="m-0 text-sm font-medium text-bad" role="alert">
                  {errorMessage}
                </p>
              )}

              <Button ref={submitButtonRef} type="submit" variant="primary" disabled={status === "submitting"} className="w-full">
                {status === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Sending</span>
                  </>
                ) : (
                  "Send Inquiry"
                )}
              </Button>
            </form>
          </div>
        ) : null}
      </Dialog>
    </Band>
  );
}
