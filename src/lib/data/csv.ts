/** Comma, semicolon or tab, whichever the first line uses most outside quotes. */
function delimiterOf(text: string) {
  const counts: Record<string, number> = { ",": 0, ";": 0, "\t": 0 };
  let quoted = false;
  for (const char of text) {
    if (char === '"') quoted = !quoted;
    else if (!quoted && char === "\n") break;
    else if (!quoted && char in counts) counts[char]++;
  }
  return counts["\t"] >= counts[","] && counts["\t"] >= counts[";"] && counts["\t"] > 0 ? "\t" : counts[";"] > counts[","] ? ";" : ",";
}

/** Rows of cells. Quoted cells may hold delimiters, line breaks and doubled quotes. */
export function parseDelimited(input: string): string[][] {
  const text = input.replace(/^﻿/, "");
  const delimiter = delimiterOf(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell === "") quoted = true;
    else if (char === delimiter) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      rows.push(row);
      row = [];
    } else cell += char;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((value) => value.trim() !== ""));
}

export type Sheet = { columns: string[]; rows: (string | null)[][] };

/** The first row names the columns. Blank and repeated names are made distinct, and short rows are padded. */
export function sheetFrom(text: string): Sheet {
  const [head = [], ...body] = parseDelimited(text);
  const width = Math.max(head.length, ...body.map((cells) => cells.length));
  const seen = new Map<string, number>();
  const columns = Array.from({ length: width }, (_, index) => {
    const name = (head[index] ?? "").trim() || `Column ${index + 1}`;
    const count = (seen.get(name) ?? 0) + 1;
    seen.set(name, count);
    return count > 1 ? `${name} (${count})` : name;
  });
  return { columns, rows: body.map((cells) => Array.from({ length: width }, (_, index) => cells[index] ?? "")) };
}

const quote = (value: string | null) => (value === null ? "" : /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);

export const toCsv = (columns: string[], rows: (string | null)[][]) => [columns, ...rows].map((cells) => cells.map(quote).join(",")).join("\r\n");

/** Orders text as text and numbers as numbers, with empty cells last either way. */
export function compareCells(a: string | null, b: string | null, direction: 1 | -1) {
  const emptyA = a === null || a === "";
  const emptyB = b === null || b === "";
  if (emptyA || emptyB) return emptyA === emptyB ? 0 : emptyA ? 1 : -1;
  const numberA = Number(a);
  const numberB = Number(b);
  if (!Number.isNaN(numberA) && !Number.isNaN(numberB)) return (numberA - numberB) * direction;
  return a!.localeCompare(b!, undefined, { numeric: true, sensitivity: "base" }) * direction;
}
