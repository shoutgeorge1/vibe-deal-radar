import type { NeighborhoodDraft, ScoringMode } from "@/utils/scoring";

export const STORAGE_KEY = "vibe-deal-radar-state";

export type PersistedState = {
  rows: NeighborhoodDraft[];
  scoringMode: ScoringMode;
};

function normalizeRow(raw: Record<string, unknown>, idFallback: string): NeighborhoodDraft {
  return {
    id: typeof raw.id === "string" ? raw.id : idFallback,
    name: typeof raw.name === "string" ? raw.name : "",
    coffee: typeof raw.coffee === "number" ? raw.coffee : 3,
    restaurants: typeof raw.restaurants === "number" ? raw.restaurants : 3,
    bars: typeof raw.bars === "number" ? raw.bars : 3,
    safety: typeof raw.safety === "number" ? raw.safety : 3,
    parking: typeof raw.parking === "number" ? raw.parking : 3,
    avgRent: typeof raw.avgRent === "number" ? raw.avgRent : 0,
    listingCount: typeof raw.listingCount === "number" ? raw.listingCount : 0,
    distanceToUcla: typeof raw.distanceToUcla === "number" ? raw.distanceToUcla : 0,
    notes: typeof raw.notes === "string" ? raw.notes : "",
    visited: Boolean(raw.visited),
    dealSpotted: Boolean(raw.dealSpotted),
  };
}

const MODES: ScoringMode[] = ["balanced", "lifestyle_max", "deal_hunter"];

function isScoringMode(v: unknown): v is ScoringMode {
  return typeof v === "string" && (MODES as string[]).includes(v);
}

export function loadPersistedState(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    const o = parsed as Record<string, unknown>;
    const rowsRaw = o.rows;
    if (!Array.isArray(rowsRaw)) return null;
    const rows = rowsRaw.map((r, i) =>
      normalizeRow(r as Record<string, unknown>, `legacy-${i}`),
    );
    const scoringMode = isScoringMode(o.scoringMode) ? o.scoringMode : "balanced";
    return { rows, scoringMode };
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore quota / private mode */
  }
}
