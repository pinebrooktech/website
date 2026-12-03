"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BAND } from "@/components/app/dpdpa";
import { record } from "@/lib/audit";
import { ownsCheck } from "@/lib/dpdpa/access";
import { addressOf } from "@/lib/dpdpa/address";
import { ANSWERS, SECTORS, SIZES, areasFor, bandsOf, isAnswer, previewSummary, questionKey } from "@/lib/dpdpa/readiness";
import { addRun, runByJob, saveAreas } from "@/lib/dpdpa/runs";
import type { ChildrenData } from "@/lib/dpdpa/types";
import { addQuery, requestHelp } from "@/lib/queries";
import { checkLink } from "@/lib/queries-links";
import { READINESS_AREAS } from "@/lib/services/catalogue";
import { Refusal, actorOf, requirePermission } from "@/lib/session";
import { appPath } from "@/lib/paths";

const PATH = appPath("/readiness");
const back = (query: Record<string, string>): never => redirect(`${PATH}?${new URLSearchParams(query)}`);

async function permitted(message: string) {
  try {
    return await requirePermission("readiness", message);
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
}

/**
 * A readiness check: the questionnaire on pinebrooktechnologies.com/dpdpa/readiness, scored by area and
 * shown back as a preview. It is not a scan; the website scan is the DPDPA scanner, a separate service.
 * The whole form, each answer beside its question, goes to Queries for the team.
 */
export async function startReadinessCheck(form: FormData) {
  const user = await permitted("The DPDPA readiness check is not available to you.");
  const url = addressOf(form);
  const organisation = String(form.get("organisation") ?? "").trim().slice(0, 120);
  const sectorAnswer = String(form.get("sector") ?? "");
  const sector = (SECTORS as readonly string[]).includes(sectorAnswer) ? sectorAnswer : "";
  const sizeAnswer = String(form.get("size") ?? "");
  const size = SIZES.find((entry) => entry.value === sizeAnswer)?.value ?? "";
  const kidsAnswer = String(form.get("kids") ?? "");
  const kids = kidsAnswer === "yes" || kidsAnswer === "no" ? kidsAnswer : "";
  if (!url) back({ new: "1", error: "Enter your website address, like https://www.example.com." });
  if (!sector || !size || !kids) back({ new: "1", error: "Tell us your sector, how many people's data you hold and whether you serve children." });
  // Every question in every area that applies; the Children's data area only where children may use the service.
  const answers: Record<string, string> = { kids };
  let missing = 0;
  for (const area of areasFor({ kids })) {
    area.questions.forEach((_, index) => {
      const key = questionKey(area, index);
      const value = form.get(key);
      if (isAnswer(value)) answers[key] = value;
      else missing += 1;
    });
  }
  if (missing) back({ new: "1", error: `Answer every question. ${missing} ${missing === 1 ? "is" : "are"} still open.` });

  const childrenData: ChildrenData = kids === "yes" ? "yes" : "no";
  const about = { sector, size, kids, ...(organisation ? { organisation } : {}) };
  const jobId = `answers-${randomUUID()}`;
  await addRun({
    jobId,
    kind: "preview",
    url: url!,
    organisationId: null,
    organisationName: organisation || null,
    startedBy: user.email,
    startedRole: user.role,
    childrenData,
    answers: { ...answers, ...about },
    status: "complete",
  });
  const answerLabel = (value: string) => ANSWERS.find((answer) => answer.value === value)?.label ?? value;
  // The run's areas are stored first, so a failure there does not leave a request for the team about an unfinished check;
  // the audit entry and the request do not depend on one another.
  await saveAreas(jobId, {});
  const [, query] = await Promise.all([
    record(actorOf(user), "readiness.check_started", url, { check: jobId, ...about }),
    addQuery({
      source: "readiness",
      topic: `DPDPA readiness: ${new URL(url!).hostname}`,
      name: user.name,
      email: user.email,
      organisation,
      data: {
        website: url,
        organisation: organisation || null,
        sector,
        peopleData: SIZES.find((entry) => entry.value === size)?.label ?? size,
        servesChildren: kids === "yes" ? "Yes" : "No",
        answers: Object.fromEntries(
          areasFor({ kids }).flatMap((area) => area.questions.map((question, index) => [`${area.name}: ${question}`, answerLabel(answers[questionKey(area, index)])])),
        ),
        check: jobId,
      },
      submittedBy: user.email,
      submittedRole: user.role,
      link: checkLink(jobId),
    }),
  ]);
  await record(actorOf(user), "queries.sent", query.ref, { topic: query.topic });
  redirect(`${PATH}?${new URLSearchParams({ check: jobId })}`);
}

/**
 * Connect: one click sends the check, with its preview by area, to Queries as a help request. The person
 * follows its status and the team's reply on the same screen.
 */
export async function connectReadiness(form: FormData) {
  const id = String(form.get("id") ?? "");
  const user = await permitted("The DPDPA readiness check is not available to you.");
  const run = await runByJob(id);
  if (!ownsCheck(user.email, run)) back({ error: "That check is not one of yours." });
  const bands = bandsOf(run!);
  const { query, created } = await requestHelp({
    source: "readiness",
    link: checkLink(id),
    topic: `DPDPA readiness: ${run!.site}`,
    message: `Connect from the readiness preview. ${previewSummary(run!)}.`,
    name: user.name,
    email: user.email,
    organisation: run!.organisationName ?? "",
    data: {
      website: run!.url,
      preview: previewSummary(run!),
      areas: Object.fromEntries(READINESS_AREAS.filter((area) => bands[area.key]).map((area) => [area.name, BAND[bands[area.key]].name])),
      check: id,
    },
    submittedBy: user.email,
    submittedRole: user.role,
  });
  await record(actorOf(user), "queries.help_requested", query.ref, { check: id, site: run!.site, created });
  revalidatePath(appPath("/queries"));
  back({ check: id, saved: `Sent. ${query.ref} is with the PineBrook team.` });
}
