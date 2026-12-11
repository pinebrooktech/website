import { googleStart } from "./actions";

const GOOGLE_MARK = [
  ["var(--google-blue)", "M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"],
  ["var(--google-green)", "M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"],
  ["var(--google-yellow)", "M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"],
  ["var(--google-red)", "M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"],
] as const;

export function GoogleSignIn({ callbackUrl }: { callbackUrl?: string }) {
  return (
    <>
      <form action={googleStart} className="signin__form">
        {callbackUrl ? <input type="hidden" name="callbackUrl" value={callbackUrl} /> : null}
        <button type="submit" className="signin__google">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 18 18">
            {GOOGLE_MARK.map(([fill, d]) => (
              <path key={d} style={{ fill }} d={d} />
            ))}
          </svg>
          Sign in with Google
        </button>
      </form>
      <div className="signin__divider">or</div>
    </>
  );
}
