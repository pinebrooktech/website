import { notFound } from "next/navigation";

/**
 * Any address that matches no other page. Signed-in people get the workspace's "not found" inside the app, the very
 * page Settings answers with when someone who is not a super asks for it, so an address that is not there and one
 * that is there but not theirs look the same.
 */
export default function Missing() {
  notFound();
}
