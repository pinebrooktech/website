"use server";

import { revalidatePath } from "next/cache";
import { completeTour } from "@/lib/iam";
import { currentUser } from "@/lib/session";

export async function finishTour() {
  const user = await currentUser();
  if (!user || user.blocked) return;
  await completeTour(user.email);
  revalidatePath("/", "layout");
}
