"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { AREAS, CHECKS, SCOPE, type Scope } from "@/lib/dpdpa/assessment-checks";
import { applies, isProgress, isStatus, scoreAssessment, type Answer } from "@/lib/dpdpa/assessment-score";
import { createAssessment, deleteAssessment, getAssessment, readAnswers, saveFindings, savePlan, setShared, updateAssessment } from "@/lib/dpdpa/assessments";
import { getOrganisation } from "@/lib/iam";
import { appPath } from "@/lib/paths";
import { Refusal, actorOf, requirePermission } from "@/lib/session";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const text = (form: FormData, name: string, max: number) =>
  String(form.get(name) ?? "")
    .trim()
    .slice(0, max);

const listPath = (query: Record<string, string>) => appPath(`/assessments?${new URLSearchParams(query)}`);
const pagePath = (id: string, query: Record<string, string>, anchor = "") => appPath(`/assessments/${encodeURIComponent(id)}?${new URLSearchParams(query)}${anchor}`);

const team = () => requirePermission("assessments.edit", "Only the PineBrook team runs assessments.");

function dateOf(form: FormData, name: string, label: string, required: boolean) {
  const value = text(form, name, 10);
  if (!value) {
    if (required) throw new Refusal(`Give the ${label}.`);
    return null;
  }
  if (!DATE.test(value) || Number.isNaN(Date.parse(value))) throw new Refusal(`The ${label} should be a date.`);
  return value;
}

function details(form: FormData) {
  const assessor = text(form, "assessor", 120);
  if (!assessor) throw new Refusal("Name the assessor.");
  const startedOn = dateOf(form, "startedOn", "start date", true)!;
  const dueOn = dateOf(form, "dueOn", "report due date", false);
  if (dueOn && dueOn < startedOn) throw new Refusal("The report is due before the assessment starts.");
  const scope = {} as Scope;
  for (const { key, question } of SCOPE) {
    const answer = form.get(`scope.${key}`);
    if (answer !== "yes" && answer !== "no") throw new Refusal(`Answer "${question}"`);
    scope[key] = answer === "yes";
  }
  return { assessor, startedOn, dueOn, scope };
}

async function editable(form: FormData) {
  const user = await team();
  const id = text(form, "id", 64);
  const assessment = id ? await getAssessment(id) : null;
  if (!assessment) throw new Refusal("That assessment no longer exists.");
  return { user, assessment };
}

function done(id: string, saved: string, anchor = "", extra: Record<string, string> = {}): never {
  revalidatePath(appPath("/assessments"));
  redirect(pagePath(id, { saved, ...extra }, anchor));
}

export async function startAssessment(form: FormData) {
  let id: string;
  let name: string;
  try {
    const user = await team();
    const organisation = await getOrganisation(text(form, "organisation", 64));
    if (!organisation || organisation.archivedAt) throw new Refusal("Pick an organisation.");
    const input = details(form);
    id = await createAssessment({
      organisationId: organisation.id,
      ...input,
      by: user.email,
    });
    name = organisation.name;
    await record(actorOf(user), "assessment.started", id, {
      organisation: organisation.name,
      assessor: input.assessor,
    });
  } catch (error) {
    if (error instanceof Refusal) redirect(listPath({ error: error.message }));
    throw error;
  }
  done(id, `Started the assessment for ${name}. Work through the checklist below.`);
}

export async function editDetails(form: FormData) {
  let id = text(form, "id", 64);
  try {
    const { user, assessment } = await editable(form);
    id = assessment.id;
    const input = details(form);
    await updateAssessment(assessment.id, { ...input, by: user.email });
    await record(actorOf(user), "assessment.details_saved", assessment.id, {
      organisation: assessment.organisationName,
    });
  } catch (error) {
    if (error instanceof Refusal) redirect(id ? pagePath(id, { error: error.message }) : listPath({ error: error.message }));
    throw error;
  }
  done(id, "Saved the details and scope.");
}

export async function saveArea(form: FormData) {
  let id = text(form, "id", 64);
  const areaKey = text(form, "area", 32);
  const area = AREAS.find((entry) => entry.key === areaKey);
  const anchor = area ? `#area-${area.key}` : "";
  try {
    const { user, assessment } = await editable(form);
    id = assessment.id;
    if (!area) throw new Refusal("That part of the checklist no longer exists.");
    const findings = CHECKS.filter((check) => check.area === area.key && applies(check, assessment.scope)).map((check) => {
      const raw = form.get(`status.${check.id}`);
      const status: Answer["status"] = isStatus(raw) ? raw : null;
      const proof = text(form, `proof.${check.id}`, 300);
      const notes = text(form, `notes.${check.id}`, 1000);
      if ((status === "met" || status === "partly") && !proof)
        throw new Refusal(`Say where the proof for ${check.id} is kept before marking it ${status === "met" ? "Met" : "Partly met"}.`);
      return { checkId: check.id, status, proof, notes };
    });
    if (findings.length) await saveFindings(assessment.id, findings, user.email);
    await record(actorOf(user), "assessment.area_saved", assessment.id, {
      organisation: assessment.organisationName,
      area: area.name,
    });
  } catch (error) {
    if (error instanceof Refusal) redirect(id ? pagePath(id, { error: error.message, area: areaKey }, anchor) : listPath({ error: error.message }));
    throw error;
  }
  done(id, `Saved ${area.name}.`, anchor, { area: area.key });
}

export async function saveActionPlan(form: FormData) {
  let id = text(form, "id", 64);
  try {
    const { user, assessment } = await editable(form);
    id = assessment.id;
    const { gaps } = scoreAssessment(assessment.scope, await readAnswers(assessment.id));
    const rows = gaps.map(({ check }) => {
      const raw = form.get(`progress.${check.id}`);
      return {
        checkId: check.id,
        owner: text(form, `owner.${check.id}`, 120),
        due: dateOf(form, `due.${check.id}`, `due date for ${check.id}`, false),
        progress: isProgress(raw) ? raw : ("not_started" as const),
      };
    });
    if (rows.length) await savePlan(assessment.id, rows, user.email);
    await record(actorOf(user), "assessment.plan_saved", assessment.id, {
      organisation: assessment.organisationName,
    });
  } catch (error) {
    if (error instanceof Refusal) redirect(id ? pagePath(id, { error: error.message }, "#plan") : listPath({ error: error.message }));
    throw error;
  }
  done(id, "Saved the action plan.", "#plan");
}

export async function shareAssessment(form: FormData) {
  let id = text(form, "id", 64);
  const share = form.get("share") === "yes";
  let name: string;
  try {
    const { user, assessment } = await editable(form);
    id = assessment.id;
    name = assessment.organisationName;
    await setShared(assessment.id, share, user.email);
    await record(actorOf(user), share ? "assessment.shared" : "assessment.unshared", assessment.id, { organisation: name });
  } catch (error) {
    if (error instanceof Refusal) redirect(id ? pagePath(id, { error: error.message }) : listPath({ error: error.message }));
    throw error;
  }
  done(id, share ? `Shared with ${name}. Its clients can read it now.` : `${name} can no longer see this assessment.`);
}

export async function removeAssessment(form: FormData) {
  let name: string;
  try {
    const user = await requirePermission("delete", "Only admins delete assessments.");
    const id = text(form, "id", 64);
    const assessment = id ? await getAssessment(id) : null;
    if (!assessment) throw new Refusal("That assessment no longer exists.");
    await deleteAssessment(assessment.id);
    name = assessment.organisationName;
    await record(actorOf(user), "assessment.deleted", assessment.id, {
      organisation: name,
    });
  } catch (error) {
    if (error instanceof Refusal) redirect(listPath({ error: error.message }));
    throw error;
  }
  revalidatePath(appPath("/assessments"));
  redirect(listPath({ saved: `Deleted the assessment for ${name}.` }));
}
