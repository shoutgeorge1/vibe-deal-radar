/** Full row in the UI; parking is collected for future scoring (not in vibe formula). */
export type NeighborhoodDraft = {
  id: string;
  name: string;
  coffee: number;
  restaurants: number;
  bars: number;
  safety: number;
  parking: number;
  avgRent: number;
  listingCount: number;
  distanceToUcla: number;
  notes: string;
  visited: boolean;
  dealSpotted: boolean;
};

/** Inputs used by individual score functions (parking reserved for future scoring). */
export type VibeInputs = {
  coffee: number;
  restaurants: number;
  bars: number;
  safety: number;
};

export type DealInputs = {
  listingCount: number;
  avgRent: number;
};

export type TotalScoreInputs = VibeInputs &
  DealInputs & {
    distanceToUcla: number;
  };

export type ScoringMode = "balanced" | "lifestyle_max" | "deal_hunter";

export const SCORING_MODE_LABELS: Record<ScoringMode, string> = {
  balanced: "Balanced",
  lifestyle_max: "Lifestyle Max",
  deal_hunter: "Deal Hunter",
};

const MODE_WEIGHTS: Record<ScoringMode, { vibe: number; deal: number; location: number }> = {
  balanced: { vibe: 2, deal: 2, location: 1 },
  lifestyle_max: { vibe: 3, deal: 1, location: 1 },
  deal_hunter: { vibe: 1, deal: 3, location: 1 },
};

export function getModeWeights(mode: ScoringMode) {
  return MODE_WEIGHTS[mode];
}

export function calculateVibeScore(input: VibeInputs): number {
  return (
    input.coffee * 2 +
    input.restaurants * 1.5 +
    input.bars * 1 +
    input.safety * 1.5
  );
}

/** Base deal score; +10% when a deal was spotted on the ground. */
export function calculateDealScore(input: DealInputs, options?: { dealSpotted?: boolean }): number {
  const base = input.listingCount * 1.5 - input.avgRent / 1000;
  return options?.dealSpotted ? base * 1.1 : base;
}

export function calculateLocationScore(distanceToUcla: number): number {
  return 10 - distanceToUcla;
}

export function calculateTotalScore(
  input: TotalScoreInputs,
  options?: { mode?: ScoringMode; visited?: boolean; dealSpotted?: boolean },
): number {
  const mode = options?.mode ?? "balanced";
  const w = MODE_WEIGHTS[mode];
  const vibe = calculateVibeScore(input);
  const deal = calculateDealScore(input, { dealSpotted: options?.dealSpotted });
  const location = calculateLocationScore(input.distanceToUcla);
  let total = vibe * w.vibe + deal * w.deal + location * w.location;
  if (options?.visited) {
    total *= 1.05;
  }
  return total;
}

/** 0–3 from notes length + visited; maps to Low / Medium / High in UI. */
export function calculateConfidence(notes: string, visited: boolean): number {
  return (notes.length > 20 ? 1 : 0) + (visited ? 2 : 0);
}
