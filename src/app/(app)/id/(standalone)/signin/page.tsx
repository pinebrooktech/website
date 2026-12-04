import { mailConfigured } from "@/lib/signin";
import { EmailCodeForm } from "./EmailCodeForm";
import { PROBLEMS } from "@/lib/services/catalogue";
import { Preview } from "./Preview";
import { ProblemGrid } from "./ProblemGrid";
import { SlimFooter } from "@/components/site/Footer";
import { SlimHeader } from "@/components/site/SlimHeader";
import { TrustLogos } from "@/components/site/Trust";

// The nine problems PineBrook solves. DPDPA Compliance, the tenth service, is what the preview beside them already shows.
const PROBLEM_TILES = PROBLEMS.map(({ title, icon }) => ({ title, icon }));

export const metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  Configuration: "Sign-in is not set up correctly yet. Email it@pinebrooktechnologies.com for help.",
};

/**
 * Sign-in: the headline and the looping readiness preview on the left; on the right one box holding the nine problems we fix (a 3 by 3
 * grid with a flowing line) beside the sign-in form, and the hosting partners' audits as a row of logos under it.
 */
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string; callbackUrl?: string }> }) {
  const { error, callbackUrl } = await searchParams;
  const problem = error ? (ERRORS[error] ?? "Sign-in did not finish. Try again.") : null;
  // Development prints codes to the server log, so the form works there without a mail service.
  // Codes are signed with AUTH_SECRET and sessions need it too, so without it the form cannot work.
  const codes = Boolean(process.env.AUTH_SECRET) && (mailConfigured || process.env.NODE_ENV !== "production");
  return (
    <div data-theme="light" className="auth signin">
      <SlimHeader />
      <main className="signin__main">
        <div className="signin__intro">
          <h1 className="signin__headline">
            Check your <span>DPDPA</span> Readiness
          </h1>
          <Preview />
        </div>
        <div className="signin__side">
          <div className="signin__box">
            <ProblemGrid items={PROBLEM_TILES} />
            <section className="signin__card" aria-labelledby="signin-title">
              <h2 id="signin-title" className="signin__title">
                Sign in
              </h2>
              <p className="signin__lead">New or returning, use your work email. We send a one-time code; no password to remember.</p>
              {problem ? (
                <p role="alert" className="notice notice--bad">
                  {problem}
                </p>
              ) : null}
              {codes ? (
                <>
                  <EmailCodeForm callbackUrl={callbackUrl} />
                  <p className="signin__note">Your first 3 website scans are free.</p>
                </>
              ) : (
                <p className="signin__note">Sign-in is not set up yet. Email it@pinebrooktechnologies.com for help.</p>
              )}
            </section>
          </div>
          <TrustLogos />
        </div>
      </main>
      <SlimFooter />
    </div>
  );
}
