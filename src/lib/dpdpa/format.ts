import { SEVERITY } from "@/lib/dpdpa/copy";
import type { ControlDefinition, ControlResult, ReportView, Status } from "@/lib/dpdpa/types";
const IST = "Asia/Kolkata";
export function formatScanDate(iso: string): string {
    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: IST,
    }).format(new Date(iso));
}
export function formatShortDate(iso: string): string {
    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: IST,
    }).format(new Date(iso));
}
export function formatLongDate(isoDate: string): string {
    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${isoDate}T00:00:00Z`));
}
export function formatMs(ms: number): string {
    return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;
}
export function formatCount(n: number): string {
    return new Intl.NumberFormat("en-IN").format(n);
}
export function plural(n: number, one: string, many = `${one}s`): string {
    return `${formatCount(n)} ${n === 1 ? one : many}`;
}
export function scoreSentence(band: string, score: number | null | undefined, coverage: [
    number,
    number
] | number[]): string {
    const [assessed, total] = coverage;
    if (score === null || score === undefined) {
        return `${band}. We couldn't score this scan: none of the ${total} controls gave a clear result.`;
    }
    return `${band}: ${score} out of 100, based on ${assessed} of the ${total} controls we could check.`;
}
export function hostOf(url: string): string {
    try {
        return new URL(url).host;
    }
    catch {
        return url;
    }
}
export type Finding = {
    result: ControlResult;
    control: ControlDefinition;
};
export function findings(view: ReportView): Finding[] {
    return view.report.results
        .filter((r) => view.controls[r.control_id] !== undefined)
        .map((r) => ({ result: r, control: view.controls[r.control_id] }));
}
export function priorityOrder(view: ReportView): (a: Finding, b: Finding) => number {
    const weight = view.category_weights;
    const catalogue = Object.keys(view.controls);
    return (a, b) => SEVERITY[b.control.severity].rank - SEVERITY[a.control.severity].rank ||
        (weight[b.control.category] ?? 0) - (weight[a.control.category] ?? 0) ||
        catalogue.indexOf(a.control.id) - catalogue.indexOf(b.control.id);
}
export function countByStatus(view: ReportView): Record<Status, number> {
    const counts: Record<Status, number> = {
        GAP: 0,
        PASS: 0,
        UNCLEAR: 0,
        NOT_ASSESSABLE: 0,
        INFO: 0,
    };
    for (const r of view.report.results)
        counts[r.status] += 1;
    return counts;
}
export function areaCounts(view: ReportView, category: string): {
    gap: number;
    pass: number;
    check: number;
    info: number;
} {
    const counts = { gap: 0, pass: 0, check: 0, info: 0 };
    for (const { result, control } of findings(view)) {
        if (control.category !== category)
            continue;
        if (result.status === "GAP")
            counts.gap += 1;
        else if (result.status === "PASS")
            counts.pass += 1;
        else if (result.status === "INFO")
            counts.info += 1;
        else
            counts.check += 1;
    }
    return counts;
}
export function daysUntil(isoDate: string, now: Date): number {
    const target = Date.parse(`${isoDate}T00:00:00Z`);
    return Math.ceil((target - now.getTime()) / 86400000);
}
export function evidenceUrl(scanId: string, path: string): string {
    return `/api/scans/${encodeURIComponent(scanId)}/evidence/file?path=${encodeURIComponent(path)}`;
}
export function scanRelativePath(scanId: string, path: string): string {
    const marker = `/${scanId}/`;
    const p = `/${path.replaceAll("\\", "/")}`;
    return p.includes(marker) ? p.split(marker)[1] : p.slice(1);
}
export type StripCell = {
    id: string;
    title: string;
    status: Status;
    severity: ControlDefinition["severity"];
    category: string;
};
export type StripGroup = {
    category: string;
    cells: StripCell[];
};
export function stripGroups(view: ReportView): StripGroup[] {
    const order = [
        ...view.category_order,
        ...new Set(Object.values(view.controls).map((c) => c.category)),
    ].filter((c, i, all) => all.indexOf(c) === i);
    const status = new Map(view.report.results.map((r) => [r.control_id, r.status]));
    return order
        .map((category) => ({
        category,
        cells: Object.values(view.controls)
            .filter((c) => c.category === category && status.has(c.id))
            .map((c) => ({
            id: c.id,
            title: c.title,
            status: status.get(c.id)!,
            severity: c.severity,
            category,
        })),
    }))
        .filter((g) => g.cells.length > 0);
}
