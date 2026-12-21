import { Button } from "./ui";
import { PathsTrack } from "./PathsTrack";
import { DaysLeft } from "./DaysLeft";
import { ONBOARD } from "@/lib/onboard";
import { TESTIMONIALS } from "@/lib/testimonials";

type Path = {
  key: string;
  /** The tab that stays visible once the next card covers this one. */
  tag: string;
  /** The situation, in the visitor's own words. */
  voice: string;
  steps: string[];
  proof?: { text: string; by?: string; link?: { label: string; href: string } };
  action: { label: string; href: string };
  more: { label: string; href: string };
  dark?: true;
  /** Shows the days left until the Act's core duties apply. */
  countdown?: true;
};

const hospital = TESTIMONIALS[0];

const PATHS: Path[] = [
  {
    key: "dpdpa",
    tag: "DPDPA compliance",
    voice: "“The DPDP Act applies to us from 13 May 2027, and we don’t know where all our personal data sits.”",
    steps: [
      "Score the ten areas of the Act with a free readiness check.",
      "Fix consent, rights requests, retention and vendor terms.",
      "Keep it working with DPO support and breach runbooks.",
    ],
    proof: {
      text: `“${hospital.quote}”`,
      by: `${hospital.name}, ${hospital.place}`,
      link: { label: "See their scan, before and after", href: "/dpdpa/uttaracare" },
    },
    action: { label: "Start the Readiness Check", href: ONBOARD.readiness },
    more: { label: "DPDPA services", href: "/dpdpa" },
    countdown: true,
  },
  {
    key: "automation",
    tag: "Automation and AI",
    voice: "“Our people spend their days copying data between systems and chasing approvals.”",
    steps: [
      "Find the manual work worth automating, and what it costs you today.",
      "Build the fix: process automation, AI agents and predictive alerts.",
      "Keep it running with monitoring and systems that heal themselves.",
    ],
    action: { label: "Book Your Assessment", href: ONBOARD.request() },
    more: { label: "How we automate", href: "#automation" },
  },
  {
    key: "gcc",
    tag: "Capability centre",
    voice: "“Our IT costs keep rising, our vendors are scattered, and our team is stretched.”",
    steps: [
      "Take on IT and cloud operations, service desk and application support as your extended team.",
      "Bring scattered vendors under one line of governance and reporting.",
      "Move in steps: assess, transition, stabilise, optimise, automate.",
    ],
    proof: { text: "Our capability centres target 30–40% lower cost and 98% SLA compliance." },
    action: { label: "Talk to Our Leadership", href: "/contact" },
    more: { label: "How a capability centre works", href: "/capabilities#gcc" },
  },
  {
    key: "clients",
    tag: "Already a client",
    voice: "“We already work with PineBrook. Where do we see our requests and reports?”",
    steps: [
      "Every request you have sent, with the team’s reply.",
      "Your readiness checks and full DPDPA scan reports.",
      "New requests in one click from the Services hub.",
    ],
    proof: { text: "Sign in with your work email. We send a one-time code, no password needed." },
    action: { label: "Open Your Workspace", href: ONBOARD.start },
    more: { label: "Sign-in help", href: "mailto:it@pinebrooktechnologies.com" },
    dark: true,
  },
];

// Four starting points, one card each, in the visitor's own words. On wide screens the section pins and the page's
// scroll moves the cards sideways (PathsTrack); elsewhere they are a plain vertical list.
export function StartingPoints() {
  return (
    <PathsTrack
      id="starting-points"
      labelledBy="paths-title"
      labels={PATHS.map((path) => path.tag)}
      head={
        <div className="paths__head">
          <h2 id="paths-title" className="paths__title">Where are you starting from?</h2>
          <p className="paths__lead">Pick the one that sounds like you.</p>
        </div>
      }
    >
      {PATHS.map((path) => (
        <li key={path.key} className="paths__card">
          <article className="paths__sheet" data-theme={path.dark ? "dark" : "light"} aria-labelledby={`path-${path.key}`}>
            <div className="paths__top">
              <h3 id={`path-${path.key}`} className="paths__tag">{path.tag}</h3>
              {path.countdown ? <DaysLeft /> : null}
            </div>
            <p className="paths__voice">{path.voice}</p>
            <div className="paths__body">
              <ul className="paths__steps">
                {path.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
              {path.proof ? (
                <p className="paths__proof">
                  {path.proof.text}
                  {path.proof.by ? <span>{path.proof.by}</span> : null}
                  {path.proof.link ? (
                    <a className="paths__more" href={path.proof.link.href}>
                      {path.proof.link.label}
                    </a>
                  ) : null}
                </p>
              ) : null}
              <div className="paths__actions">
                <Button href={path.action.href} size="lg" variant="primary">
                  {path.action.label}
                </Button>
                <a className="paths__more" href={path.more.href}>
                  {path.more.label}
                </a>
              </div>
            </div>
          </article>
        </li>
      ))}
    </PathsTrack>
  );
}
