export type Status = "PASS" | "GAP" | "UNCLEAR" | "NOT_ASSESSABLE" | "INFO";
export type Severity = "high" | "medium" | "low";
export type ScenarioId = "S1" | "S2" | "S3";
export type ChildrenData = "yes" | "no" | "unsure";
export type JobStatus = "queued" | "running" | "complete" | "failed" | "cancelled";

export type ScanSummary = {
  scan_id: string;
  url: string;
  site: string;
  scanned_at: string;
  overall_score: number | null;
  band: string;
  coverage: [number, number];
  status_counts: Partial<Record<Status, number>>;
  strip: [string, Status][];
  not_applicable_categories?: string[];
};

export type ScanPage = { items: ScanSummary[]; next_cursor: string | null };

export type EvidenceRef = {
  kind: "screenshot" | "har" | "request" | "cookie" | "dom_excerpt" | "text_quote" | "absence" | "declaration";
  path: string;
  excerpt?: string | null;
  t_ms?: number | null;
  span?: { path: string; start: number; end: number } | null;
  searched_for?: string[];
  scope?: string | null;
};

export type ControlResult = {
  control_id: string;
  status: Status;
  confidence: "high" | "medium" | "low";
  summary: string;
  evidence: EvidenceRef[];
  details: Record<string, unknown>;
};

export type ControlDefinition = {
  id: string;
  category: string;
  title: string;
  severity: Severity;
  references: string[];
  in_force_from: string;
  detector: string;
  why: string;
  fix: string;
  manual_review_note?: string | null;
};

export type Report = {
  scan_id: string;
  url: string;
  scanned_at: string;
  tool_version: string;
  scan_location: string;
  overall_score: number | null;
  coverage: [number, number];
  category_scores: Record<string, number | null>;
  not_applicable_categories?: string[];
  results: ControlResult[];
  links_count?: Record<string, number>;
  children_data?: ChildrenData | null;
  capture_problems?: string[];
};

type ScenarioState = { scenario: ScenarioId; banner_found: boolean | null; blocked_suspected: boolean | null; screenshots: string[] };

export type ReportView = {
  report: Report;
  site: string;
  band: string;
  coverage_warning: string | null;
  controls: Record<string, ControlDefinition>;
  category_order: string[];
  category_weights: Record<string, number>;
  control_weights?: Record<string, number>;
  scenarios: ScenarioState[];
  discovered_pages: Record<string, string>;
};

type TrackerCell = { seen: boolean; first_t_ms: number | null; requests: number; cookies: string[] };
type TrackerRow = { vendor: string; category: string; domains: string[]; cells: Record<ScenarioId, TrackerCell> };
export type TrackerGrid = { rows: TrackerRow[]; banner_found: boolean | null };

export type ShownStatus = Status | "NOT_SCORED";
export type GapItem = { control_id: string; title: string; category: string; severity: Severity; references: string[]; recommendation: boolean };
export type GapReportView = {
  scan_id: string;
  url: string;
  site: string;
  scanned_at: string;
  overall_score: number | null;
  band: string;
  coverage: [number, number];
  assessed: boolean;
  counts: Partial<Record<ShownStatus, number>>;
  top_gaps: GapItem[];
  gap_total: number;
  more_gaps: number;
  to_confirm: number;
};

type ProgressEvent = { stage: string; state: string; t_ms: number; detail: Record<string, unknown> };

export type JobView = {
  job_id: string;
  url: string;
  children_data: ChildrenData;
  status: JobStatus;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
  scan_id: string | null;
  failure: "url_rejected" | "scan_error" | "timeout" | "cancelled" | null;
  failure_reason: string | null;
  queue_position: number | null;
  events: ProgressEvent[];
};

export const CATEGORY: Record<string, string> = {
  consent_trackers: "Consent & Cookies",
  notice: "Privacy Notice",
  contact_grievance: "Grievance Redressal",
  rights: "Your Users' Rights",
  children: "Children's Data",
  retention: "Data Retention",
  informational: "Website Security",
};

export const STATUS_NAME: Record<Status, string> = {
  GAP: "Action required",
  PASS: "Met",
  UNCLEAR: "Not evident on website",
  NOT_ASSESSABLE: "Needs your confirmation",
  INFO: "Observation",
};

export const AREAS: { key: string; name: string; checks: number }[] = [
  { key: "consent_trackers", name: "Consent", checks: 8 },
  { key: "notice", name: "Privacy notice", checks: 7 },
  { key: "contact_grievance", name: "Grievance redressal", checks: 3 },
  { key: "rights", name: "Your users' rights", checks: 2 },
  { key: "children", name: "Children's data", checks: 2 },
  { key: "informational", name: "Website security", checks: 2 },
  { key: "retention", name: "Data retention", checks: 1 },
];

export type LawExcerpt = { ref: string; instrument: "act" | "rules" | null; number: string | null; heading: string | null; text: string | null };

export type ThirdParty = {
  domain: string;
  category: string | null;
  vendor: string | null;
  requests: number;
  scenarios: ScenarioId[];
  hosting_region_inferred: string | null;
};
