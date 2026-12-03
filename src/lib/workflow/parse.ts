import { LIMITS } from "./types";

export function isHttpUrl(value: string) {
  if (value.length > LIMITS.url || !/^https?:\/\/\S+$/i.test(value)) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export function sourceKind(url: string, fallback: string) {
  if (!url) return fallback;
  if (!/^https?:\/\/(www\.)?github\.com\//i.test(url)) return "Link";
  if (/\/projects?\//i.test(url)) return "GitHub Project";
  if (/\/issues\/\d+/i.test(url)) return "GitHub Issue";
  if (/\/pull\/\d+/i.test(url)) return "GitHub PR";
  return "GitHub";
}

export const splitPeople = (value: string) =>
  value
    .split(/[,;]/)
    .map((name) => name.trim())
    .filter(Boolean);

export const joinPeople = (value: string) => splitPeople(value).join(", ").slice(0, LIMITS.assignees);

/** One line of tab-separated (pasted from Excel) or comma-separated text. */
function cells(line: string) {
  if (line.includes("\t")) return line.split("\t");
  const out: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' && quoted && line[i + 1] === '"') {
      cell += '"';
      i++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      out.push(cell);
      cell = "";
    } else {
      cell += char;
    }
  }
  out.push(cell);
  return out;
}

export type ImportRow = { title: string; description: string; assignees: string; url: string };

/**
 * Columns are Title, Description, Assignees, Link. The first cell that is a link becomes the
 * source, wherever it sits, so a bare GitHub URL on a line is a complete row.
 */
export function parseImport(text: string): ImportRow[] {
  const rows: ImportRow[] = [];
  for (const line of text.split(/\r?\n/)) {
    const values = cells(line).map((value) => value.trim());
    if (!values.join("") || /^title$/i.test(values[0])) continue;

    let url = "";
    const rest: string[] = [];
    for (const value of values) {
      if (!url && isHttpUrl(value)) url = value;
      else rest.push(value);
    }

    let title = rest[0] ?? "";
    if (!title && url) {
      const github = url.match(/github\.com\/([^/]+\/[^/]+)\/(?:issues|pull)\/(\d+)/i);
      title = github ? `${github[1]} #${github[2]}` : url.replace(/^https?:\/\//i, "");
    }
    if (!title) continue;

    rows.push({
      title: title.slice(0, LIMITS.title),
      description: (rest[1] ?? "").slice(0, LIMITS.description),
      assignees: joinPeople(rest[2] ?? ""),
      url,
    });
  }
  return rows;
}
