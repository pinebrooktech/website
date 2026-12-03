"use server";

import { record } from "@/lib/audit";
import { collectAnswers, SECTORS, SIZES } from "@/lib/dpdpa/readiness";
import { addRun, saveAreas } from "@/lib/dpdpa/runs";
import { Refusal, actorOf, requirePermission } from "@/lib/session";

export type SavedCheck = { ok: true; jobId: string } | { ok: false; error: string };

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Stores a readiness check the visitor made on the public page as their own, once they are signed in and have asked for it with
 * "Save and Track This Check". The answers are checked here as the workspace form's are; the check is named by the id the browser
 * made, so asking twice stores it once. It is the visitor's check only: nothing goes to Queries or to the team.
 */
export async function saveReadinessCheck(input: { id: string; organisation: string; sector: string; size: string; kids: string; answers: Record<string, string> }): Promise<SavedCheck> {
  let user;
  try {
    user = await requirePermission("readiness", "The DPDPA readiness check is not available to you.");
  } catch (error) {
    if (error instanceof Refusal) return { ok: false, error: error.message };
    throw error;
  }
  const organisation = String(input?.organisation ?? "").trim().slice(0, 120);
  const sector = (SECTORS as readonly string[]).includes(input?.sector) ? input.sector : "";
  const size = SIZES.find((entry) => entry.value === input?.size)?.value ?? "";
  const kids = input?.kids === "yes" || input?.kids === "no" ? input.kids : null;
  if (!ID.test(String(input?.id)) || !sector || !size || !kids) return { ok: false, error: "Those answers could not be saved. Take the check again." };
  const given = input.answers && typeof input.answers === "object" ? input.answers : {};
  const { answers, missing } = collectAnswers(kids, (key) => given[key]);
  if (missing) return { ok: false, error: "Those answers were incomplete, so they were not saved. Take the check again." };

  const jobId = `answers-${input.id.toLowerCase()}`;
  const about = { sector, size, kids, ...(organisation ? { organisation } : {}) };
  await addRun({
    jobId,
    kind: "preview",
    // A check made on the public page has no website; the name the person gave it stands in, as a check's title.
    url: organisation || "Saved readiness check",
    organisationId: null,
    organisationName: organisation || null,
    startedBy: user.email,
    startedRole: user.role,
    childrenData: kids,
    answers: { ...answers, ...about },
    status: "complete",
  });
  await saveAreas(jobId, {});
  await record(actorOf(user), "readiness.check_saved", jobId, { check: jobId, ...about });
  return { ok: true, jobId };
}
