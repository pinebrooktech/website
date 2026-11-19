import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

// Services moved to Home. Old links land on the pane there.
export default function ServicesPage() {
  redirect("/home#services");
}
