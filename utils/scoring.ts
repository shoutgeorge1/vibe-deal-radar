export type CommuteType = "direct" | "transfer" | "unknown";

export type Neighborhood = {
  id: string;
  name: string;
  description: string;
  /** JPEG data URL from on-device photo; kept in localStorage only. */
  photoDataUrl: string | null;
  vibe: number;
  safety: number;
  commuteUcla: number;
  affordability: number;
  notes: string;
  visited: boolean;
  lastVisitedAt: string | null;
  commuteType: CommuteType;
};

export type SortMode = "score" | "commute" | "recent";

function clamp1to5(n: number): number {
  return Math.min(5, Math.max(1, Math.round(Number(n) || 3)));
}

export function normalizeCommuteType(v: unknown): CommuteType {
  if (v === "direct" || v === "transfer" || v === "unknown") return v;
  return "unknown";
}

/** For “Best commute” sort: direct → unknown → transfer. */
export function commuteRank(t: CommuteType): number {
  if (t === "direct") return 0;
  if (t === "unknown") return 1;
  return 2;
}

/** Average of four scores (1–5). Unchanged by visit/commute flags. */
export function calculateOverallScore(n: Neighborhood): number {
  const v = clamp1to5(n.vibe);
  const s = clamp1to5(n.safety);
  const c = clamp1to5(n.commuteUcla);
  const a = clamp1to5(n.affordability);
  return (v + s + c + a) / 4;
}

function normalizePhoto(v: unknown): string | null {
  if (typeof v === "string" && v.startsWith("data:image/")) return v;
  return null;
}

export function normalizeNeighborhood(n: Neighborhood): Neighborhood {
  const last =
    typeof n.lastVisitedAt === "string" && n.lastVisitedAt.trim() !== ""
      ? n.lastVisitedAt
      : null;
  return {
    ...n,
    photoDataUrl: normalizePhoto(n.photoDataUrl),
    vibe: clamp1to5(n.vibe),
    safety: clamp1to5(n.safety),
    commuteUcla: clamp1to5(n.commuteUcla),
    affordability: clamp1to5(n.affordability),
    commuteType: normalizeCommuteType(n.commuteType),
    lastVisitedAt: last,
  };
}

/** Shown under name when `visited` and `lastVisitedAt` are set. */
export function formatVisitedLabel(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startThen = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round(
    (startToday.getTime() - startThen.getTime()) / (24 * 60 * 60 * 1000),
  );
  if (diffDays === 0) return "Visited today";
  if (diffDays === 1) return "Visited 1 day ago";
  return `Visited ${diffDays} days ago`;
}

export function commuteTypeLabel(t: CommuteType): string {
  if (t === "direct") return "🚌 Direct bus";
  if (t === "transfer") return "⚠️ Requires transfer";
  return "❓ Not checked";
}
