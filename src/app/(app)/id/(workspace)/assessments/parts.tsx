import { Input, Select } from "@/components/ui";
import { StatusDot, type Tone } from "@/components/app/parts";
import { SCOPE, type Scope } from "@/lib/dpdpa/assessment-checks";
import type { Rating } from "@/lib/dpdpa/assessment-score";

export const RATING: Record<Rating, { tone: Tone; text: string }> = {
  green: { tone: "ok", text: "Green" },
  amber: { tone: "warn", text: "Amber" },
  red: { tone: "bad", text: "Red" },
};

export function RatingDot({ rating }: { rating: Rating | null }) {
  if (!rating) return <StatusDot tone="neutral">Not started</StatusDot>;
  return <StatusDot tone={RATING[rating].tone}>{RATING[rating].text}</StatusDot>;
}

export const dateText = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${value}T00:00:00Z`))
    : "Not set";

export function DetailFields({ assessor, startedOn, dueOn, scope }: { assessor: string; startedOn: string; dueOn: string | null; scope: Scope | null }) {
  return (
    <>
      <Input id="assessment-assessor" label="Assessor" name="assessor" required maxLength={120} defaultValue={assessor} autoComplete="off" />
      <Input id="assessment-start" label="Assessment start date" name="startedOn" type="date" required defaultValue={startedOn} />
      <Input id="assessment-due" label="Report due date" name="dueOn" type="date" defaultValue={dueOn ?? ""} />
      {SCOPE.map(({ key, question, turnsOn }) => (
        <Select
          key={key}
          id={`scope-${key}`}
          label={question}
          hint={`Yes turns on: ${turnsOn}`}
          name={`scope.${key}`}
          required
          defaultValue={scope ? (scope[key] ? "yes" : "no") : ""}
        >
          <option value="" disabled>
            Choose
          </option>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </Select>
      ))}
    </>
  );
}
