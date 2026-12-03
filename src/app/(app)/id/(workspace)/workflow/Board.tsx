"use client";

import { useEffect, useRef, useState, useTransition, type DragEvent, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/app/Button";
import { COLUMN_DOT } from "@/components/app/parts";
import { COLUMNS, DONE_WINDOW_DAYS, LIMITS, type Card, type Column } from "@/lib/workflow/types";
import Link from "next/link";
import { archiveCard, createCard, deleteCardNow, editCard, importCards, moveCard, type Result } from "./actions";
import { appPath } from "@/lib/paths";

const REFRESH_MS = 15_000;
const isHttpUrl = (value: string) => /^https?:\/\/\S+$/i.test(value);

type Panel = { kind: "card"; id: string } | { kind: "new" } | { kind: "import" } | null;

const inColumn = (cards: Card[], col: Column) => cards.filter((card) => card.col === col).sort((a, b) => a.position - b.position);

/** The same placement the server makes, applied at once so the board does not wait on the network. */
function place(cards: Card[], id: string, col: Column, before: string | null): Card[] | null {
  const card = cards.find((entry) => entry.id === id);
  if (!card) return null;
  const list = inColumn(cards, col).filter((entry) => entry.id !== id);
  const index = before ? list.findIndex((entry) => entry.id === before) : -1;
  const position =
    index < 0
      ? (list.at(-1)?.position ?? 0) + 1
      : index === 0
        ? list[0].position - 1
        : (list[index - 1].position + list[index].position) / 2;
  if (card.col === col && card.position === position) return null;
  const doneAt = card.col === col ? card.doneAt : col === "done" ? Date.now() : null;
  return cards.map((entry) => (entry.id === id ? { ...entry, col, position, doneAt } : entry));
}

function Meta({ card }: { card: Card }) {
  return (
    <div className="wf-meta">
      <span className="wf-chip">{card.sourceKind}</span>
      <span>{card.id}</span>
    </div>
  );
}

/** "live" while a Neon Realtime subscription keeps the cards current. Anything else falls back to polling. */
export type LiveState = "off" | "connecting" | "live" | "stale" | "closed" | "error";

export type BoardAccess = { canDelete: boolean; archived: number };

export function Board({
  cards: initial,
  hiddenDone,
  live = "off",
  access,
}: {
  cards: Card[];
  hiddenDone: number;
  live?: LiveState;
  access: BoardAccess;
}) {
  const router = useRouter();
  const [cards, setCards] = useState(initial);
  const [panel, setPanel] = useState<Panel>(null);
  const [status, setStatus] = useState("");
  const [formError, setFormError] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Column | null>(null);
  const [pending, startTransition] = useTransition();

  const dragId = useRef<string | null>(null);
  const latest = useRef(initial);
  const busy = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const importText = useRef<HTMLTextAreaElement>(null);

  // Fresh server data replaces local state, except mid-drag, where it waits for the drop.
  useEffect(() => {
    latest.current = initial;
    if (!dragId.current) setCards(initial);
  }, [initial]);

  // Picks up other people's changes whenever the live subscription is not delivering them.
  const polling = live !== "live";
  useEffect(() => {
    if (!polling) return;
    const tick = () => {
      if (document.visibilityState === "visible" && !dragId.current && busy.current === 0) router.refresh();
    };
    const timer = setInterval(tick, REFRESH_MS);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", tick);
    };
  }, [router, polling]);

  useEffect(() => {
    if (!panel) return;
    panelRef.current?.querySelector<HTMLElement>("h2")?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // Re-run only when a different panel opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel?.kind, panel?.kind === "card" ? panel.id : null]);

  function open(next: Panel, from: HTMLElement) {
    opener.current = from;
    setFormError("");
    setPanel(next);
  }

  function close() {
    setPanel(null);
    setFormError("");
    // A card that moved column was redrawn, so find it again by id.
    const card = opener.current?.dataset.card;
    const target = opener.current?.isConnected
      ? opener.current
      : card
        ? document.querySelector<HTMLElement>(`[data-card="${card}"]`)
        : null;
    target?.focus();
  }

  function run(next: Card[] | null, action: () => Promise<Result>, onSuccess?: () => void) {
    if (next) setCards(next);
    busy.current += 1;
    startTransition(async () => {
      try {
        const result = await action();
        if (result.error) {
          setStatus(result.error);
          router.refresh();
        } else {
          setStatus(result.message ?? "");
          onSuccess?.();
        }
      } catch {
        setStatus("Could not save that change. Try again.");
        router.refresh();
      } finally {
        busy.current -= 1;
      }
    });
  }

  function move(id: string, col: Column, before: string | null = null) {
    const next = place(cards, id, col, before);
    if (next) run(next, () => moveCard(id, col, before));
  }

  function onDrop(event: DragEvent<HTMLElement>, col: Column) {
    event.preventDefault();
    const id = dragId.current;
    dragId.current = null;
    setOver(null);
    setDragging(null);
    if (!id) return;
    let before: string | null = null;
    for (const node of event.currentTarget.querySelectorAll<HTMLElement>("[data-card]")) {
      const box = node.getBoundingClientRect();
      if (node.dataset.card !== id && event.clientY < box.top + box.height / 2) {
        before = node.dataset.card ?? null;
        break;
      }
    }
    move(id, col, before);
  }

  function submitNew(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title") ?? "").trim();
    const url = String(data.get("url") ?? "").trim();
    if (!title) return setFormError("Give the card a title.");
    if (url && !isHttpUrl(url)) return setFormError("The source link must start with http:// or https://, or be left empty.");
    setFormError("");
    run(
      null,
      async () => {
        const result = await createCard({ title, url, description: data.get("description"), assignees: data.get("assignees") });
        if (result.error) setFormError(result.error);
        return result;
      },
      () => {
        form.reset();
        close();
      },
    );
  }

  function submitImport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const raw = String(new FormData(form).get("rows") ?? "");
    if (!raw.trim()) return setFormError("Nothing to import yet. Paste at least one row or link.");
    setFormError("");
    run(
      null,
      async () => {
        const result = await importCards(raw);
        if (result.error) setFormError(result.error);
        return result;
      },
      () => {
        form.reset();
        close();
      },
    );
  }

  const selected = panel?.kind === "card" ? cards.find((card) => card.id === panel.id) : undefined;

  return (
    <main className="wf" data-theme="light">
      <header className="wf-head">
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>Workspace</span>
          <h1 style={{ margin: 0, font: "var(--text-h3)", color: "var(--ink)" }}>
            Delivery <span style={{ color: "var(--accent-text)" }}>workflow.</span>
          </h1>
        </div>
        <div className="wf-actions">
          <span role="status" className="wf-status">
            {status || (live === "error" ? "Live updates stopped. The board now refreshes every 15 seconds." : "")}
          </span>
          <Link href={appPath("/workflow/archived")} className="link-action">
            Archived{access.archived ? ` (${access.archived})` : ""}
          </Link>
          <Button variant="outline" onClick={(event: MouseEvent<HTMLButtonElement>) => open({ kind: "import" }, event.currentTarget)}>
            Import Work
          </Button>
          <Button onClick={(event: MouseEvent<HTMLButtonElement>) => open({ kind: "new" }, event.currentTarget)}>New Card</Button>
        </div>
      </header>

      <div className="wf-board">
        {COLUMNS.map(({ key, name }) => {
          const list = inColumn(cards, key);
          return (
            <section
              key={key}
              aria-label={name}
              className="wf-col"
              data-over={over === key}
              onDragOver={(event) => {
                if (!dragId.current) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                if (over !== key) setOver(key);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null);
              }}
              onDrop={(event) => onDrop(event, key)}
            >
              <div className="wf-col__head">
                <span aria-hidden="true" className="wf-col__dot" style={{ background: COLUMN_DOT[key] }} />
                <h2 className="wf-col__name">{name}</h2>
                <span className="wf-col__count">
                  {list.length}
                  {key === "done" ? ` · last ${DONE_WINDOW_DAYS} days` : ""}
                </span>
              </div>
              <div className="wf-list">
                {list.map((card) => (
                  <div
                    key={card.id}
                    data-card={card.id}
                    role="button"
                    tabIndex={0}
                    draggable
                    className="wf-card"
                    data-dragging={dragging === card.id}
                    onClick={(event) => open({ kind: "card", id: card.id }, event.currentTarget)}
                    onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        open({ kind: "card", id: card.id }, event.currentTarget);
                      }
                    }}
                    onDragStart={(event) => {
                      dragId.current = card.id;
                      event.dataTransfer.setData("text/plain", card.id);
                      event.dataTransfer.effectAllowed = "move";
                      setDragging(card.id);
                    }}
                    onDragEnd={() => {
                      setDragging(null);
                      setOver(null);
                      // Still set means the drag was cancelled: catch up on anything that arrived meanwhile.
                      if (dragId.current) {
                        dragId.current = null;
                        setCards(latest.current);
                      }
                    }}
                  >
                    <Meta card={card} />
                    <div className="wf-title">{card.title}</div>
                    {card.assignees.length ? (
                      <div className="wf-people">
                        {card.assignees.map((person) => (
                          <span key={person}>{person}</span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
                {list.length === 0 ? (
                  <p className="wf-empty">
                    {key === "done" ? `Nothing finished in the last ${DONE_WINDOW_DAYS} days` : "Drop a card here"}
                  </p>
                ) : null}
                {key === "done" && hiddenDone > 0 ? (
                  <p className="wf-empty">
                    {hiddenDone} older than {DONE_WINDOW_DAYS} days hidden
                  </p>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>

      {selected ? (
        <aside ref={panelRef} className="wf-panel" role="dialog" aria-labelledby="wf-panel-title">
          <Meta card={selected} />
          <h2 id="wf-panel-title" tabIndex={-1} className="wf-panel__title">
            {selected.title}
          </h2>
          {selected.author ? <p className="wf-sub">Author: {selected.author}</p> : null}
          <p className="wf-body">{selected.description || "No description."}</p>
          {selected.sourceUrl ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <a href={selected.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600 }}>
                Open source link
              </a>
              <span className="wf-url">{selected.sourceUrl}</span>
            </div>
          ) : null}
          <form
            key={selected.id}
            className="wf-form"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const input = {
                title: String(form.get("title") ?? "").trim(),
                description: String(form.get("description") ?? "").trim(),
                assignees: String(form.get("assignees") ?? ""),
                url: String(form.get("url") ?? "").trim(),
              };
              if (!input.title) return setFormError("Give the card a title.");
              if (input.url && !isHttpUrl(input.url)) return setFormError("The source link must start with http:// or https://, or be left empty.");
              setFormError("");
              run(
                cards.map((card) =>
                  card.id === selected.id
                    ? {
                        ...card,
                        title: input.title,
                        description: input.description,
                        sourceUrl: input.url,
                        assignees: input.assignees
                          .split(/[,;]/)
                          .map((name) => name.trim())
                          .filter(Boolean),
                      }
                    : card,
                ),
                () => editCard(selected.id, input),
              );
            }}
          >
            <label className="wf-field">
              <span className="wf-label">Title</span>
              <input name="title" type="text" required maxLength={LIMITS.title} defaultValue={selected.title} className="wf-input" />
            </label>
            <label className="wf-field">
              <span className="wf-label">Description</span>
              <textarea
                name="description"
                rows={4}
                maxLength={LIMITS.description}
                defaultValue={selected.description}
                className="wf-input wf-textarea"
              />
            </label>
            <label className="wf-field">
              <span className="wf-label">Assignees, comma separated</span>
              <input
                name="assignees"
                type="text"
                maxLength={LIMITS.assignees}
                defaultValue={selected.assignees.join(", ")}
                className="wf-input"
              />
            </label>
            <label className="wf-field">
              <span className="wf-label">Source link</span>
              <input name="url" type="url" maxLength={LIMITS.url} defaultValue={selected.sourceUrl} className="wf-input" />
            </label>
            <p className="wf-error" role="alert">
              {formError}
            </p>
            <div>
              <Button type="submit" variant="outline">
                Save Changes
              </Button>
            </div>
          </form>
          <div className="wf-field">
            <span className="wf-label">Move to</span>
            <div className="wf-row">
              {COLUMNS.filter((column) => column.key !== selected.col).map((column) => (
                <Button key={column.key} variant="outline" onClick={() => move(selected.id, column.key)}>
                  {column.name}
                </Button>
              ))}
            </div>
          </div>
          <div className="wf-row wf-row--end">
            {access.canDelete ? (
              <Button
                variant="ghost"
                style={{ color: "var(--danger)" }}
                onClick={() => {
                  if (!window.confirm(`Delete ${selected.id} “${selected.title}” for good? This cannot be undone.`)) return;
                  setPanel(null);
                  run(
                    cards.filter((card) => card.id !== selected.id),
                    () => deleteCardNow(selected.id),
                  );
                }}
              >
                Delete
              </Button>
            ) : null}
            <Button
              variant="outline"
              onClick={() => {
                setPanel(null);
                run(
                  cards.filter((card) => card.id !== selected.id),
                  () => archiveCard(selected.id),
                );
              }}
            >
              Archive
            </Button>
            <Button onClick={close}>Close</Button>
          </div>
        </aside>
      ) : null}

      {panel?.kind === "new" ? (
        <aside ref={panelRef} className="wf-panel" role="dialog" aria-labelledby="wf-new-title">
          <h2 id="wf-new-title" tabIndex={-1} className="wf-panel__title">
            New card
          </h2>
          <p className="wf-body">New cards land in To Do. Only the title is required. You are recorded as the author.</p>
          <form className="wf-form" onSubmit={submitNew} noValidate>
            <label className="wf-field">
              <span className="wf-label">Title</span>
              <input name="title" type="text" maxLength={LIMITS.title} required className="wf-input" />
            </label>
            <label className="wf-field">
              <span className="wf-label">Description</span>
              <textarea name="description" maxLength={LIMITS.description} rows={4} className="wf-input wf-textarea" />
            </label>
            <label className="wf-field">
              <span className="wf-label">Assignees, comma separated</span>
              <input name="assignees" type="text" maxLength={LIMITS.assignees} placeholder="Asha, Ravi" className="wf-input" />
            </label>
            <label className="wf-field">
              <span className="wf-label">Source link, optional</span>
              <input
                name="url"
                type="url"
                maxLength={LIMITS.url}
                placeholder="https://github.com/org/repo/issues/12"
                className="wf-input"
              />
            </label>
            <p role="alert" className="wf-error">
              {formError}
            </p>
            <div className="wf-row wf-row--end">
              <Button variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                Create Card
              </Button>
            </div>
          </form>
        </aside>
      ) : null}

      {panel?.kind === "import" ? (
        <aside ref={panelRef} className="wf-panel" role="dialog" aria-labelledby="wf-import-title">
          <h2 id="wf-import-title" tabIndex={-1} className="wf-panel__title">
            Import work
          </h2>
          <p className="wf-body">
            Paste rows copied from Excel, or GitHub issue and project links, one per line. Columns: Title, Description, Assignees, Link.
            Separate several assignees with a semicolon. New cards land in To Do.
          </p>
          <form className="wf-form" onSubmit={submitImport}>
            <label className="wf-field">
              <span className="wf-label">Rows to import</span>
              <textarea
                ref={importText}
                name="rows"
                rows={9}
                className="wf-input wf-textarea"
                style={{ fontFamily: "var(--font-mono)" }}
                placeholder="Fix login timeout, Sessions drop after 5 minutes, Asha, https://github.com/org/repo/issues/12"
              />
            </label>
            <label className="wf-field">
              <span className="wf-label">Or load a .csv file</span>
              <input
                type="file"
                accept=".csv,.tsv,.txt,text/csv,text/plain"
                onChange={async (event) => {
                  const file = event.currentTarget.files?.[0];
                  if (file && importText.current) importText.current.value = await file.text();
                }}
              />
            </label>
            <p role="alert" className="wf-error">
              {formError}
            </p>
            <div className="wf-row wf-row--end">
              <Button variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                Add To Board
              </Button>
            </div>
          </form>
        </aside>
      ) : null}
    </main>
  );
}
