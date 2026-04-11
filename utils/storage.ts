import {
  type CommuteType,
  type Neighborhood,
  normalizeCommuteType,
  normalizeNeighborhood,
} from "@/utils/scoring";

export const STORAGE_KEY = "neighborhood-scout-state";

export type PersistedState = {
  rows: Neighborhood[];
};

function normalizeRow(raw: Record<string, unknown>, idFallback: string): Neighborhood {
  const legacy = raw as Record<string, unknown>;
  const name = typeof legacy.name === "string" ? legacy.name : "";
  const notes = typeof legacy.notes === "string" ? legacy.notes : "";
  const visited = Boolean(legacy.visited);
  const description = typeof legacy.description === "string" ? legacy.description : "";

  let lastVisitedAt: string | null = null;
  if (typeof legacy.lastVisitedAt === "string" && legacy.lastVisitedAt.trim() !== "") {
    lastVisitedAt = legacy.lastVisitedAt;
  }

  const commuteType: CommuteType = normalizeCommuteType(legacy.commuteType);

  if (
    typeof legacy.vibe === "number" &&
    typeof legacy.safety === "number" &&
    typeof legacy.commuteUcla === "number" &&
    typeof legacy.affordability === "number"
  ) {
    return normalizeNeighborhood({
      id: typeof legacy.id === "string" ? legacy.id : idFallback,
      name,
      description,
      photoDataUrl:
        typeof legacy.photoDataUrl === "string" ? legacy.photoDataUrl : null,
      vibe: legacy.vibe as number,
      safety: legacy.safety as number,
      commuteUcla: legacy.commuteUcla as number,
      affordability: legacy.affordability as number,
      notes,
      visited,
      lastVisitedAt: visited ? lastVisitedAt : null,
      commuteType,
    });
  }

  return normalizeNeighborhood({
    id: typeof legacy.id === "string" ? legacy.id : idFallback,
    name,
    description,
    photoDataUrl:
      typeof legacy.photoDataUrl === "string" ? legacy.photoDataUrl : null,
    vibe: 3,
    safety: 3,
    commuteUcla: 3,
    affordability: 3,
    notes,
    visited,
    lastVisitedAt: visited ? lastVisitedAt : null,
    commuteType,
  });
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
      normalizeRow(r as Record<string, unknown>, `row-${i}`),
    );
    return { rows };
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}
