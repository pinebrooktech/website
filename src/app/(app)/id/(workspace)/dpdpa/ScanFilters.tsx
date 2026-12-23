"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type FormEvent } from "react";
import { Input, Select } from "@/components/ui";
import { appPath } from "@/lib/paths";

const SITE_PAUSE_MS = 400;

type Filters = { organisation: string; result: string; site: string };

function query(form: HTMLFormElement): string {
  const data = new FormData(form);
  const params = new URLSearchParams();
  for (const name of ["organisation", "result", "site"] as const) {
    const value = String(data.get(name) ?? "").trim();
    if (value) params.set(name, value);
  }
  return params.toString();
}

function blank(form: HTMLFormElement) {
  for (const field of Array.from(form.elements)) {
    if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement)
      field.value = "";
  }
}

export function ScanFilters({
  organisation,
  organisations,
  result,
  results,
  site,
  active,
}: Filters & {
  organisations: { id: string; name: string }[];
  results: [string, string][];
  active: boolean;
}) {
  const router = useRouter();
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function apply(form: HTMLFormElement) {
    clearTimeout(pending.current);
    const search = query(form);
    router.replace(search ? appPath(`/dpdpa?${search}`) : appPath("/dpdpa"));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    apply(event.currentTarget);
  }

  return (
    <form
      onSubmit={submit}
      className="inline-form"
      role="search"
      aria-label="Filter scans"
    >
      <Select
        name="organisation"
        defaultValue={organisation}
        aria-label="Organisation"
        onChange={(event) => apply(event.currentTarget.form!)}
        style={{ flex: "0 1 228px" }}
      >
        <option value="">All organisations</option>
        {organisations.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.name}
          </option>
        ))}
        <option value="none">No organisation</option>
      </Select>
      <Select
        name="result"
        defaultValue={result}
        aria-label="Result"
        onChange={(event) => apply(event.currentTarget.form!)}
        style={{ flex: "0 1 228px" }}
      >
        {results.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </Select>
      <Input
        name="site"
        defaultValue={site}
        placeholder="Website"
        aria-label="Website"
        onChange={(event) => {
          const form = event.currentTarget.form!;
          clearTimeout(pending.current);
          pending.current = setTimeout(() => apply(form), SITE_PAUSE_MS);
        }}
        style={{ flex: "1 1 240px" }}
      />
      {active ? (
        <Link
          href={appPath("/dpdpa")}
          onClick={(event) => {
            clearTimeout(pending.current);
            blank(event.currentTarget.closest("form")!);
          }}
        >
          Clear
        </Link>
      ) : null}
    </form>
  );
}
