export type Result = "up" | "slow" | "down";
export type Status = "up" | "degraded" | "down" | "pending";

export type MonitorConfig = {
  id: string;
  name: string;
  url: string;
  method: "GET" | "HEAD";
  /** Exact status code to require. null accepts any 2xx or 3xx. */
  expect: number | null;
  /** Text the response body must contain. Empty skips the body check. */
  keyword: string;
  timeoutMs: number;
  /** A passing check slower than this counts as slow. */
  slowMs: number;
  /** Shown on the public status page. */
  public: boolean;
  paused: boolean;
  /** Archived monitors are not checked and appear only in the archived list. */
  archived: boolean;
  createdAt: number;
};

export type CheckOutcome = { t: number; result: Result; ms: number; detail: string };

/** [time, response ms, 0 down | 1 up | 2 slow] */
export type Sample = [number, number, 0 | 1 | 2];

export type DayTotals = { n: number; down: number; slow: number; ms: number };

export type MonitorData = {
  status: Status;
  since: number;
  /** Consecutive checks that were not up. */
  streak: number;
  last: CheckOutcome | null;
  recent: Sample[];
  days: Record<string, DayTotals>;
};

export type IncidentEvent = { t: number; text: string };

export type Incident = {
  id: string;
  monitorId: string;
  name: string;
  public: boolean;
  severity: "down" | "degraded";
  startedAt: number;
  resolvedAt: number | null;
  events: IncidentEvent[];
};

export type Snapshot = {
  monitors: { config: MonitorConfig; data: MonitorData }[];
  incidents: Incident[];
};
