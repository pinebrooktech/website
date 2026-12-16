import Link from "next/link";
import { mailConfigured } from "@/lib/signin";
import { EmailCodeForm } from "./EmailCodeForm";
import { GoogleSignIn } from "./GoogleSignIn";
import { Preview } from "./Preview";
import { SlimFooter } from "@/components/site/Footer";
import { SlimHeader } from "@/components/site/SlimHeader";

export const metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  Configuration: "Sign-in is not set up correctly yet. Email it@pinebrooktechnologies.com for help.",
  AccessDenied: "This Google account cannot sign in here. Use the email OTP instead, or email it@pinebrooktechnologies.com for help.",
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string; callbackUrl?: string }> }) {
  const { error, callbackUrl } = await searchParams;
  const problem = error ? (ERRORS[error] ?? "Sign-in did not finish. Try again.") : null;
  const codes = Boolean(process.env.AUTH_SECRET) && (mailConfigured || process.env.NODE_ENV !== "production");
  const google = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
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
                  {google ? <GoogleSignIn callbackUrl={callbackUrl} /> : null}
                  <EmailCodeForm callbackUrl={callbackUrl} />
                  <p className="signin__note">
                    Your details are handled as per our{" "}
                    <Link href="/privacy" target="_blank" rel="noopener noreferrer">
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </>
              ) : (
                <p className="signin__note">Sign-in is not set up yet. Email it@pinebrooktechnologies.com for help.</p>
              )}
            </section>
          </div>
        </div>
      </main>
      <SlimFooter />
    </div>
  );
}
