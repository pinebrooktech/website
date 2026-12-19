import { CountUp } from "./CountUp";
import { Offers } from "./hero/Offers";
import { ScanCount } from "./hero/ScanCount";
import { Preview } from "./ReadinessPreview";
import { ScanCta } from "./hero/ScanCta";
import { ScrollCue } from "./hero/ScrollCue";

const clients = [
  { name: "Uttara Care Hospital", src: "/clients/uttara-care.webp", width: 94, height: 40 },
  { name: "ISSA Foundation", src: "/clients/issa-foundation.webp", width: 96, height: 40 },
];

const stats = [
  { label: "Years of experience", value: <CountUp value="25+" /> },
  { label: "DPDPA scans run", value: <ScanCount /> },
  { label: "Efficiency gain", value: <CountUp value="30%" /> },
  {
    label: "Trusted by",
    value: (
      <ul className="hero__logos">
        {clients.map((client) => (
          <li key={client.name}>
            <img src={client.src} alt={client.name} width={client.width} height={client.height} decoding="async" />
          </li>
        ))}
      </ul>
    ),
  },
];

// Hero: 60% mist field, 30% navy type, stones and lines, 10% brand blue for the stream and the action.
export function Hero() {
  return (
    <section className="hero" data-theme="light" aria-labelledby="hero-title">
      <div className="hero__glow" data-speed="clamp(0.8)" aria-hidden="true" />
      <div className="hero__inner">
        <div className="hero__intro">
          <h1 id="hero-title" className="hero__title">
            <span>One Partner for Compliance,</span> <span>Automation and Modern IT.</span>
          </h1>
          <div className="hero__lead">
            <div className="hero__ask">
              <span>Get your free DPDPA score in 60 seconds.</span>
              <ScanCta />
            </div>
            <span className="hero__proof">We find the cause, build the fix and keep it running.</span>
          </div>
        </div>
        <div className="stream">
          <div className="stream__aside">
            <Preview />
          </div>
          <Offers />
        </div>
        <ScrollCue href="#starting-points" />
        <dl className="hero__stats" aria-label="PineBrook in numbers">
          {stats.map((stat) => (
            <div key={stat.label} className="hero__stat">
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
