import { mailConfigured } from "@/lib/signin";
import { EmailCodeForm } from "./EmailCodeForm";
import { SOLUTIONS } from "@/lib/services/catalogue";
import { Preview } from "./Preview";
import { ServicesReel } from "./ServicesReel";
import { Testimonials } from "./Testimonials";
import { Trust } from "./Trust";

// The nine problems PineBrook solves. DPDPA Compliance, the tenth service, is what the preview above already shows.
const SERVICES = SOLUTIONS.filter((item) => !item.href).map(({ title, icon }) => ({ title, icon }));

export const metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  Configuration: "Sign-in is not set up correctly yet. Email it@pinebrooktechnologies.com for help.",
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string; callbackUrl?: string }> }) {
  const { error, callbackUrl } = await searchParams;
  const problem = error ? (ERRORS[error] ?? "Sign-in did not finish. Try again.") : null;
  // Development prints codes to the server log, so the form works there without a mail service.
  // Codes are signed with AUTH_SECRET and sessions need it too, so without it the form cannot work.
  const codes = Boolean(process.env.AUTH_SECRET) && (mailConfigured || process.env.NODE_ENV !== "production");
  return (
    <div data-theme="light" className="auth signin">
      <header className="signin__bar">
        <div className="signin__brand">
          <img src="/app-logo.webp" alt="PineBrook Accounts" width={56} height={56} />
        </div>
        <a className="signin__help" href="mailto:it@pinebrooktechnologies.com">
          Trouble signing in?
        </a>
      </header>
      <main className="signin__main">
        <div className="signin__intro">
          <h1 className="signin__headline">
            Check your <span>DPDP</span> Readiness
          </h1>
          <Preview />
          <ServicesReel items={SERVICES} />
          <Testimonials />
        </div>
        <section className="signin__card" aria-labelledby="signin-title">
          <h2 id="signin-title" className="signin__title">
            Sign in
          </h2>
          {problem ? (
            <p role="alert" className="notice notice--bad">
              {problem}
            </p>
          ) : null}
          {codes ? (
            <>
              <EmailCodeForm callbackUrl={callbackUrl} />
              <p className="signin__note">
                New here? Your first 3 website scans are free.
              </p>
            </>
          ) : (
            <p className="signin__note">Sign-in is not set up yet. Email it@pinebrooktechnologies.com for help.</p>
          )}
        </section>
      </main>
      <Trust />
    </div>
  );
}
