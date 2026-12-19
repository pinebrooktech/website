import { ONBOARD } from "@/lib/onboard";
import { PROBLEMS, slugOf } from "@/lib/services/catalogue";

const KEY = ["Lack of Automation", "High IT Costs", "Technology Debt", "Disconnected Systems"];
const OFFERS = KEY.map((title) => PROBLEMS.find((problem) => problem.title === title)!);
const firstSentence = (text: string) => text.split(/\.\s/)[0].replace(/\.$/, "");

export function Offers() {
  return (
    <section className="offers" aria-labelledby="offers-title">
      <h2 id="offers-title" className="offers__title">
        Need more than compliance?
      </h2>
      <ul className="offers__list">
        {OFFERS.map((offer) => (
          <li key={offer.title} className="offers__item">
            <span className="offers__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={offer.icon} />
              </svg>
            </span>
            <div className="offers__text">
              <p className="offers__name">{offer.title}</p>
              <p className="offers__desc">{firstSentence(offer.description)}</p>
            </div>
            <a className="offers__link" href={ONBOARD.request(slugOf(offer.title))}>
              Send a request
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
