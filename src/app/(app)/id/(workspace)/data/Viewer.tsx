"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/app/Button";
import { card, cardHead, h2, muted } from "@/components/app/parts";
import { compareCells, sheetFrom, toCsv } from "@/lib/data/csv";
import type { TableInfo, TablePage } from "@/lib/data/postgres";
import { openDatabase, openTable, query } from "./actions";

const PAGE_ROWS = 50;
const MAX_FILE_BYTES = 30 * 1024 * 1024;
const count = (value: number) => value.toLocaleString("en");

type Column = { name: string; type?: string };
type Row = (string | null)[];
type Sort = { column: number; descending: boolean } | null;
type Source =
  | { kind: "database"; link: string; label: string; tables: TableInfo[] }
  | { kind: "sheet"; name: string; columns: Column[]; rows: Row[] };

function download(name: string, columns: Column[], rows: Row[]) {
  const url = URL.createObjectURL(new Blob([toCsv(columns.map((column) => column.name), rows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name.replace(/[^\w.-]+/g, "-").replace(/\.csv$/i, "") || "data"}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/** The whole record, one field per line, for values too long for a cell. */
function RecordPanel({ columns, row, onClose }: { columns: Column[]; row: Row; onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    const close = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [onClose]);
  return (
    <aside className="wf-panel" aria-labelledby="record-title">
      <div style={cardHead}>
        <h2 id="record-title" ref={heading} tabIndex={-1} className="wf-panel__title">
          Record
        </h2>
        <Button variant="ghost" onClick={onClose} style={{ padding: 0 }}>
          Close
        </Button>
      </div>
      <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        {columns.map((column, index) => (
          <div key={index} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <dt style={{ font: "600 12px/16px var(--font-sans)", color: "var(--text-muted)", overflowWrap: "anywhere" }}>
              {column.name}
              {column.type ? <span style={{ fontWeight: 400 }}> · {column.type}</span> : null}
            </dt>
            <dd className="data-value">{row[index] === null ? <span className="data-null">null</span> : row[index] || " "}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

function Grid({
  columns,
  rows,
  sort,
  onSort,
  onOpen,
  busy = false,
}: {
  columns: Column[];
  rows: Row[];
  sort: Sort;
  onSort: (column: number) => void;
  onOpen: (row: Row) => void;
  busy?: boolean;
}) {
  return (
    <div className="data-scroll" aria-busy={busy}>
      <table className="data-grid">
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} aria-sort={sort?.column === index ? (sort.descending ? "descending" : "ascending") : undefined}>
                <button type="button" onClick={() => onSort(index)} title={column.type ? `${column.name} · ${column.type}` : column.name}>
                  {column.name}
                  <span aria-hidden="true">{sort?.column === index ? (sort.descending ? " ↓" : " ↑") : ""}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} tabIndex={0} onClick={() => onOpen(row)} onKeyDown={(event) => event.key === "Enter" && onOpen(row)}>
              {row.map((value, cell) => (
                <td key={cell}>{value === null ? <span className="data-null">null</span> : value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? <p style={{ ...muted, margin: 0, padding: 16 }}>{busy ? "Loading." : "No rows."}</p> : null}
    </div>
  );
}

function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (page: number) => void }) {
  return (
    <div className="inline-form">
      <Button variant="outline" disabled={page === 0} onClick={() => onPage(page - 1)}>
        Previous
      </Button>
      <span style={muted}>
        Page {count(page + 1)} of {count(Math.max(1, pages))}
      </span>
      <Button variant="outline" disabled={page + 1 >= pages} onClick={() => onPage(page + 1)}>
        Next
      </Button>
    </div>
  );
}

/** Rows already in the browser (a CSV, or a query's result): searched, sorted and paged here. */
function SheetView({ name, columns, rows, note }: { name: string; columns: Column[]; rows: Row[]; note?: string }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>(null);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<Row | null>(null);

  const shown = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const matched = needle ? rows.filter((row) => row.some((value) => value?.toLowerCase().includes(needle))) : rows;
    if (!sort) return matched;
    const direction = sort.descending ? -1 : 1;
    return matched.toSorted((a, b) => compareCells(a[sort.column], b[sort.column], direction));
  }, [rows, search, sort]);
  const pages = Math.ceil(shown.length / PAGE_ROWS);
  const current = Math.min(page, Math.max(0, pages - 1));

  return (
    <>
      <div className="data-bar">
        <input
          type="search"
          className="input"
          aria-label="Search rows"
          placeholder="Search every column"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
        />
        <span style={muted} role="status">
          {shown.length === rows.length ? `${count(rows.length)} rows` : `${count(shown.length)} of ${count(rows.length)} rows`}, {count(columns.length)} columns
          {note ? `. ${note}` : ""}
        </span>
        <Button variant="outline" onClick={() => download(name, columns, shown)} style={{ marginLeft: "auto" }}>
          Download CSV
        </Button>
      </div>
      <Grid
        columns={columns}
        rows={shown.slice(current * PAGE_ROWS, (current + 1) * PAGE_ROWS)}
        sort={sort}
        onSort={(column) => {
          setSort(sort?.column === column ? (sort.descending ? null : { column, descending: true }) : { column, descending: false });
          setPage(0);
        }}
        onOpen={setOpen}
      />
      <Pager page={current} pages={pages} onPage={setPage} />
      {open ? <RecordPanel columns={columns} row={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

/** A table in the database, read a page at a time. Searching and sorting happen there, over every row. */
function TableView({ link, table }: { link: string; table: TableInfo }) {
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState("");
  const [sort, setSort] = useState<{ name: string; descending: boolean } | null>(null);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<TablePage | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [open, setOpen] = useState<Row | null>(null);
  const latest = useRef(0);

  // Typing waits a moment before it asks the database.
  useEffect(() => {
    const timer = setTimeout(() => {
      setApplied(search);
      setPage(0);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const request = ++latest.current;
    setBusy(true);
    openTable(link, { schema: table.schema, table: table.name, page, search: applied, sort: sort?.name ?? null, descending: sort?.descending ?? false }).then(
      (answer) => {
        // A slower, older answer must not replace a newer one.
        if (request !== latest.current) return;
        setBusy(false);
        setError(answer.ok ? "" : answer.error);
        if (answer.ok) setData(answer.page);
      },
      () => {
        if (request !== latest.current) return;
        setBusy(false);
        setError("The request did not reach the server. Check your connection and try again.");
      },
    );
  }, [link, table.schema, table.name, page, applied, sort]);

  const columns = data?.columns ?? [];
  const sortIndex = sort ? columns.findIndex((column) => column.name === sort.name) : -1;
  const first = page * PAGE_ROWS;

  return (
    <>
      <div className="data-bar">
        <input type="search" className="input" aria-label="Search rows" placeholder="Search every column" value={search} onChange={(event) => setSearch(event.target.value)} />
        <span style={muted} role="status">
          {!data
            ? busy
              ? "Loading."
              : ""
            : data.total === 0
              ? "No rows"
              : `${count(first + 1)} to ${count(first + data.rows.length)} of ${data.capped ? "more than " : ""}${count(data.total)} rows`}
        </span>
        <Button variant="outline" disabled={!data?.rows.length} onClick={() => data && download(`${table.name}-page-${page + 1}`, columns, data.rows)} style={{ marginLeft: "auto" }}>
          Download Page
        </Button>
      </div>
      {error ? (
        <p role="alert" className="notice notice--bad">
          {error}
        </p>
      ) : null}
      {data ? (
        <>
          <Grid
            columns={columns}
            rows={data.rows}
            busy={busy}
            sort={sortIndex >= 0 ? { column: sortIndex, descending: sort!.descending } : null}
            onSort={(index) => {
              const name = columns[index].name;
              setSort(sort?.name === name ? (sort.descending ? null : { name, descending: true }) : { name, descending: false });
              setPage(0);
            }}
            onOpen={setOpen}
          />
          <Pager page={page} pages={Math.ceil(data.total / PAGE_ROWS)} onPage={setPage} />
        </>
      ) : null}
      {open ? <RecordPanel columns={columns} row={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

function QueryView({ link, starter }: { link: string; starter: string }) {
  const [sql, setSql] = useState(starter);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ columns: Column[]; rows: Row[]; more: boolean; run: number } | null>(null);

  async function run() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const answer = await query(link, sql);
      if (answer.ok) setResult({ ...answer.grid, run: Date.now() });
      else setError(answer.error);
    } catch {
      setError("The request did not reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <>
      <label className="form-field">
        Query
        <textarea
          className="input data-sql"
          rows={5}
          spellCheck={false}
          value={sql}
          onChange={(event) => setSql(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) run();
          }}
        />
      </label>
      <div className="inline-form">
        <Button onClick={run} disabled={busy || !sql.trim()}>
          {busy ? "Running" : "Run Query"}
        </Button>
        <span style={muted}>One reading statement. Ctrl or ⌘ with Enter runs it. Results stop at 1,000 rows.</span>
      </div>
      {error ? (
        <p role="alert" className="notice notice--bad">
          {error}
        </p>
      ) : null}
      {result ? (
        <SheetView key={result.run} name="query" columns={result.columns} rows={result.rows} note={result.more ? "Only the first 1,000 are shown" : undefined} />
      ) : null}
    </>
  );
}

function DatabaseView({ source }: { source: Extract<Source, { kind: "database" }> }) {
  const [filter, setFilter] = useState("");
  const [picked, setPicked] = useState<TableInfo | null>(source.tables[0] ?? null);
  const [mode, setMode] = useState<"rows" | "query">(source.tables.length ? "rows" : "query");
  const key = (table: TableInfo) => `${table.schema}.${table.name}`;
  const needle = filter.trim().toLowerCase();
  const tables = needle ? source.tables.filter((table) => key(table).toLowerCase().includes(needle)) : source.tables;
  const several = new Set(source.tables.map((table) => table.schema)).size > 1;
  const quoted = (name: string) => `"${name.replaceAll('"', '""')}"`;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
      <nav className="data-side" style={{ ...card, gap: 12 }} aria-label="Tables">
        <h2 style={h2}>Tables</h2>
        {source.tables.length > 8 ? (
          <input type="search" className="input" aria-label="Find a table" placeholder="Find a table" value={filter} onChange={(event) => setFilter(event.target.value)} />
        ) : null}
        {source.tables.length === 0 ? <p style={{ ...muted, margin: 0 }}>This user can read no tables here. A query may still work.</p> : null}
        <div className="data-tables">
          {tables.map((table) => (
            <button
              key={key(table)}
              type="button"
              className="data-table-link"
              aria-current={picked && key(picked) === key(table) ? "true" : undefined}
              onClick={() => {
                setPicked(table);
                setMode("rows");
              }}
            >
              <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{several ? key(table) : table.name}</span>
              <span className="data-table-count">{table.kind === "view" ? "view" : table.rows === null ? "" : `~${count(table.rows)}`}</span>
            </button>
          ))}
        </div>
      </nav>

      <section style={{ ...card, flex: "999 1 480px", minWidth: 0 }} aria-label={picked && mode === "rows" ? key(picked) : "Query"}>
        <div style={cardHead}>
          <h2 style={{ ...h2, overflowWrap: "anywhere" }}>{mode === "rows" && picked ? (several ? key(picked) : picked.name) : "Query"}</h2>
          <div role="group" aria-label="View" className="inline-form">
            <Button variant={mode === "rows" ? "primary" : "outline"} aria-pressed={mode === "rows"} disabled={!picked} onClick={() => setMode("rows")}>
              Rows
            </Button>
            <Button variant={mode === "query" ? "primary" : "outline"} aria-pressed={mode === "query"} onClick={() => setMode("query")}>
              Query
            </Button>
          </div>
        </div>
        {mode === "rows" && picked ? (
          <TableView key={key(picked)} link={source.link} table={picked} />
        ) : (
          <QueryView
            key={picked ? key(picked) : "none"}
            link={source.link}
            starter={picked ? `select * from ${quoted(picked.schema)}.${quoted(picked.name)} limit 100` : "select now()"}
          />
        )}
      </section>
    </div>
  );
}

export function Viewer() {
  const [text, setText] = useState("");
  const [source, setSource] = useState<Source | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const file = useRef<HTMLInputElement>(null);

  function openSheet(name: string, content: string) {
    const sheet = sheetFrom(content);
    if (!sheet.columns.length) return setError("There are no rows in that.");
    if (!sheet.rows.length) return setError("That has a header row and nothing under it.");
    setError("");
    setSource({ kind: "sheet", name, columns: sheet.columns.map((name) => ({ name })), rows: sheet.rows });
  }

  async function open() {
    const value = text.trim();
    if (!value || busy) return;
    if (!/^postgres(ql)?:\/\//i.test(value)) return openSheet("pasted", text);
    setBusy(true);
    setError("");
    try {
      const answer = await openDatabase(value);
      if (answer.ok) {
        setSource({ kind: "database", link: value, label: answer.label, tables: answer.tables });
        // The link holds a password, so it does not stay in the box.
        setText("");
      } else setError(answer.error);
    } catch {
      setError("The request did not reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  async function choose(chosen: File | undefined) {
    if (!chosen) return;
    if (chosen.size > MAX_FILE_BYTES) return setError("That file is over 30 MB. Split it, or load it into a database and paste its link.");
    openSheet(chosen.name, await chosen.text());
  }

  if (source) {
    return (
      <>
        <div className="data-bar">
          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere", minWidth: 0 }}>
            {source.kind === "database" ? source.label : source.name === "pasted" ? "Pasted rows" : source.name}
          </span>
          <span style={muted}>{source.kind === "database" ? "Read only. The link stays in this tab until you close it." : "Stays in your browser. Nothing was uploaded."}</span>
          <Button variant="outline" onClick={() => setSource(null)} style={{ marginLeft: "auto" }}>
            {source.kind === "database" ? "Close Database" : "Close File"}
          </Button>
        </div>
        {source.kind === "database" ? (
          <DatabaseView source={source} />
        ) : (
          <section style={{ ...card, minWidth: 0 }} aria-label="Rows">
            <SheetView name={source.name} columns={source.columns} rows={source.rows} />
          </section>
        )}
      </>
    );
  }

  return (
    <section style={{ ...card, maxWidth: 760 }} aria-labelledby="open">
      <h2 id="open" style={h2}>
        Open a database or a CSV
      </h2>
      <label className="form-field">
        Database link or CSV
        <textarea
          name="source"
          className="input data-sql"
          rows={6}
          spellCheck={false}
          autoComplete="off"
          placeholder={"postgresql://user:password@host/database\n\nor rows copied from a spreadsheet, with the column names on the first line"}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) open();
          }}
        />
      </label>
      <div className="inline-form">
        <Button onClick={open} disabled={busy || !text.trim()}>
          {busy ? "Opening" : "Open"}
        </Button>
        <Button variant="outline" onClick={() => file.current?.click()} disabled={busy}>
          Choose a CSV File
        </Button>
        <input
          ref={file}
          type="file"
          accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
          hidden
          onChange={(event) => {
            choose(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>
      {error ? (
        <p role="alert" className="notice notice--bad">
          {error}
        </p>
      ) : null}
      <p style={{ ...muted, margin: 0 }}>
        Postgres links work, Neon included. A database is read inside a read-only transaction, and the link is never stored: it lives in this tab and goes
        with each request. A CSV is read in your browser and is not uploaded. Use a read-only database user where you can.
      </p>
    </section>
  );
}
