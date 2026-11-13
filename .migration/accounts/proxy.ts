export { auth as proxy } from "@/auth";

export const config = {
  matcher: ["/((?!api/auth|api/cron|_next/static|_next/image|favicon.ico|logo.png).*)"],
};
