/**
 * The sign-in email: plain text and HTML, with the code in six boxes.
 *
 * Gmail's "Copy code" button, and the code suggestions on phones, find a code by reading the message's text, and
 * how they decide is not published. So the boxes must not hide the code from a reader that is not looking at them:
 *  - the plain-text part is the sentence that has always carried the code, word for word;
 *  - the six digits are adjacent inline elements with no whitespace between them, so the text of the boxes is the
 *    whole code, "123456", not "1 2 3 4 5 6" as table cells would give;
 *  - the same sentence is in the hidden preheader, which is also what a mail list shows as its preview;
 *  - the code is in the body and never the subject, which shows on lock screens.
 * Nothing is fetched from the network when the email opens: no images, fonts or tracking.
 */

const BRAND = "PineBrook Accounts";

/** The same for every address, and without the code. */
export const SIGNIN_SUBJECT = `${BRAND} sign-in code`;

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "'SFMono-Regular',Menlo,Consolas,'Liberation Mono','Courier New',monospace";

// Small enough for six boxes to fit a 320 px phone, whatever the client does with the stylesheet below.
const BOX = [
  "display:inline-block",
  "box-sizing:border-box",
  "width:38px",
  "height:52px",
  "margin:0 2px",
  "border:2px solid #94a3b8",
  "border-radius:8px",
  "background:#f8fafc",
  "color:#0f172a",
  `font:700 24px/48px ${MONO}`,
  "text-align:center",
].join(";");

export function signinEmail(code: string, minutes: number): { subject: string; text: string; html: string } {
  // The only values that reach the markup. A code is digits by construction; this keeps it so.
  if (!/^\d{6}$/.test(code)) throw new Error("A sign-in code is six digits");
  if (!Number.isInteger(minutes) || minutes < 1) throw new Error("Minutes must be a whole number");

  const sentence = `Your ${BRAND} sign-in code is ${code}`;
  const works = `It works once and expires in ${minutes} minutes.`;
  const ignore = "If you did not ask for it, ignore this email. Nobody can sign in without the code.";

  const text = [sentence, "", works, ignore].join("\n");

  // No whitespace between the spans: the digits must read as one number.
  const boxes = [...code].map((digit) => `<span class="digit" style="${BOX}">${digit}</span>`).join("");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-scheme" content="light">
<title>${SIGNIN_SUBJECT}</title>
<style>
@media (min-width:480px){.digit{width:48px !important;height:60px !important;margin:0 4px !important;font-size:30px !important;line-height:56px !important}}
</style>
</head>
<body style="margin:0;padding:0;background:#f1f5f9">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:#f1f5f9">${sentence}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f1f5f9">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="480" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:480px;background:#ffffff;border:1px solid #e2e8f0;border-top:4px solid #0066d6;border-radius:12px">
<tr><td style="padding:32px 16px 8px;font:600 18px/28px ${SANS};color:#0f172a;text-align:center">Your ${BRAND} sign-in code is</td></tr>
<tr><td align="center" style="padding:8px 8px 16px"><div role="img" aria-label="Sign-in code: ${[...code].join(" ")}" style="text-align:center;white-space:nowrap">${boxes}</div></td></tr>
<tr><td style="padding:0 16px 24px;font:400 15px/24px ${SANS};color:#475569;text-align:center">${works}</td></tr>
<tr><td style="padding:16px;border-top:1px solid #e2e8f0;font:400 13px/20px ${SANS};color:#64748b;text-align:center">${ignore}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  return { subject: SIGNIN_SUBJECT, text, html };
}
