"use client";

import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NeighborhoodCard } from "@/components/NeighborhoodCard";
import { ScoreDisplay } from "@/components/ScoreDisplay";
import { TodaysZone } from "@/components/TodaysZone";
import {
  type NeighborhoodDraft,
  type ScoringMode,
  SCORING_MODE_LABELS,
  calculateDealScore,
  calculateLocationScore,
  calculateTotalScore,
  calculateVibeScore,
} from "@/utils/scoring";
import { loadPersistedState, savePersistedState } from "@/utils/storage";

const MODES: ScoringMode[] = ["balanced", "lifestyle_max", "deal_hunter"];

function newId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `n-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function emptyRow(): NeighborhoodDraft {
  return {
    id: newId(),
    name: "",
    coffee: 3,
    restaurants: 3,
    bars: 3,
    safety: 3,
    parking: 3,
    avgRent: 0,
    listingCount: 0,
    distanceToUcla: 0,
    notes: "",
    visited: false,
    dealSpotted: false,
  };
}

const PRESETS: Omit<NeighborhoodDraft, "id">[] = [
  {
    name: "Palms",
    coffee: 4,
    restaurants: 4,
    bars: 3,
    safety: 3,
    parking: 2,
    avgRent: 2250,
    listingCount: 38,
    distanceToUcla: 4.2,
    notes: "",
    visited: false,
    dealSpotted: false,
  },
  {
    name: "Sawtelle",
    coffee: 5,
    restaurants: 5,
    bars: 4,
    safety: 4,
    parking: 2,
    avgRent: 2950,
    listingCount: 28,
    distanceToUcla: 2.8,
    notes: "",
    visited: false,
    dealSpotted: false,
  },
  {
    name: "Culver City",
    coffee: 4,
    restaurants: 4,
    bars: 4,
    safety: 4,
    parking: 3,
    avgRent: 2650,
    listingCount: 52,
    distanceToUcla: 6.5,
    notes: "",
    visited: false,
    dealSpotted: false,
  },
  {
    name: "Mar Vista",
    coffee: 3,
    restaurants: 4,
    bars: 3,
    safety: 4,
    parking: 3,
    avgRent: 2350,
    listingCount: 35,
    distanceToUcla: 4.8,
    notes: "",
    visited: false,
    dealSpotted: false,
  },
];

export default function Home() {
  const [rows, setRows] = useState<NeighborhoodDraft[]>([]);
  const [scoringMode, setScoringMode] = useState<ScoringMode>("balanced");
  const [hydrated, setHydrated] = useState(false);
  const didScrollToZone = useRef(false);

  useEffect(() => {
    startTransition(() => {
      const saved = loadPersistedState();
      if (saved) {
        setRows(saved.rows);
        setScoringMode(saved.scoringMode);
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedState({ rows, scoringMode });
  }, [hydrated, rows, scoringMode]);

  const ranked = useMemo(() => {
    const withScores = rows.map((r) => {
      const vibe = calculateVibeScore(r);
      const deal = calculateDealScore(r, { dealSpotted: r.dealSpotted });
      const location = calculateLocationScore(r.distanceToUcla);
      const total = calculateTotalScore(r, {
        mode: scoringMode,
        visited: r.visited,
        dealSpotted: r.dealSpotted,
      });
      return { row: r, vibe, deal, location, total };
    });
    return [...withScores].sort((a, b) => b.total - a.total);
  }, [rows, scoringMode]);

  const top = ranked[0];
  const second = ranked[1];
  const bestId = top?.row.id;

  useEffect(() => {
    if (!hydrated || didScrollToZone.current) return;
    const el = document.getElementById("todays-zone");
    if (!el) return;
    didScrollToZone.current = true;
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [hydrated, top?.row.id]);

  const updateRow = useCallback((id: string, next: NeighborhoodDraft) => {
    setRows((prev) => prev.map((r) => (r.id === id ? next : r)));
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const addRow = useCallback(() => {
    setRows((prev) => [...prev, emptyRow()]);
  }, []);

  const loadStarterZones = useCallback(() => {
    setRows(PRESETS.map((p) => ({ ...p, id: newId() })));
  }, []);

  const addPresets = useCallback(() => {
    setRows((prev) => [...prev, ...PRESETS.map((p) => ({ ...p, id: newId() }))]);
  }, []);

  const showEmpty = hydrated && rows.length === 0;
  const showMain = hydrated && rows.length > 0;

  return (
    <div className="min-h-full bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900">
      <div className="mx-auto max-w-3xl px-4 py-8 pb-24 sm:px-6 sm:py-10">
        <header className="mb-8 sm:mb-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
                Vibe + Deal Radar
              </h1>
              <p className="mt-1 text-base text-zinc-500 dark:text-zinc-400">
                Where should I go today?
              </p>
            </div>
            <p className="shrink-0 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500 sm:pt-1 sm:text-right">
              Los Angeles Mode
            </p>
          </div>
        </header>

        {showEmpty ? (
          <div className="mb-12 flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
            <p className="max-w-sm text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              Add a few neighborhoods or use presets to get started.
            </p>
            <button
              type="button"
              onClick={loadStarterZones}
              className="mt-6 rounded-2xl bg-zinc-900 px-6 py-3 text-base font-semibold text-white shadow-md transition hover:bg-zinc-800 hover:shadow-lg active:scale-[0.99] dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
            >
              Load starter zones
            </button>
          </div>
        ) : null}

        {showMain && top ? (
          <TodaysZone
            primary={{ name: top.row.name, total: top.total }}
            backup={second ? { name: second.row.name, total: second.total } : null}
          />
        ) : null}

        {showMain ? (
          <>
            <section aria-label="Scoring mode" className="mb-8">
              <p className="mb-2 text-center text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                Scoring mode
              </p>
              <div
                className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white/90 p-1.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/90 sm:flex-row"
                role="group"
              >
                {MODES.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setScoringMode(mode)}
                    className={`flex-1 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 sm:text-base ${
                      scoringMode === mode
                        ? "bg-zinc-900 text-white shadow-md dark:bg-white dark:text-zinc-900"
                        : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {SCORING_MODE_LABELS[mode]}
                  </button>
                ))}
              </div>
            </section>

            <section className="mb-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
              <button
                type="button"
                onClick={addRow}
                className="rounded-2xl bg-zinc-900 px-5 py-3 text-base font-semibold text-white shadow-lg shadow-zinc-900/20 transition hover:bg-zinc-800 hover:shadow-xl active:scale-[0.99] dark:bg-white dark:text-zinc-900 dark:shadow-white/10 dark:hover:bg-zinc-100"
              >
                + Add neighborhood
              </button>
              <button
                type="button"
                onClick={addPresets}
                className="rounded-2xl border-2 border-violet-500/40 bg-white px-5 py-3 text-base font-semibold text-violet-800 shadow-md transition hover:border-violet-500 hover:bg-violet-50 hover:shadow-lg active:scale-[0.99] dark:border-violet-400/40 dark:bg-zinc-900 dark:text-violet-200 dark:hover:bg-violet-950/50"
              >
                Quick add presets
              </button>
            </section>

            <section aria-label="Your neighborhoods" className="mb-16 space-y-8">
              <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">Score your picks</h2>
              {rows.map((row) => (
                <NeighborhoodCard
                  key={row.id}
                  data={row}
                  onChange={(next) => updateRow(row.id, next)}
                  onRemove={() => removeRow(row.id)}
                />
              ))}
            </section>

            <section aria-label="Rankings">
              <h2 className="mb-4 text-lg font-semibold text-zinc-800 dark:text-zinc-200">Rankings</h2>
              <p className="mb-6 text-base text-zinc-600 dark:text-zinc-400">
                Sorted by total. Visited +5% on total; deal spotted +10% on deal signal.
              </p>
              <div className="space-y-6">
                {ranked.map(({ row, vibe, deal, location, total }) => (
                  <ScoreDisplay
                    key={row.id}
                    name={row.name}
                    vibe={vibe}
                    deal={deal}
                    location={location}
                    total={total}
                    notes={row.notes}
                    visited={row.visited}
                    dealSpotted={row.dealSpotted}
                    isBest={row.id === bestId && ranked.length > 0}
                  />
                ))}
              </div>
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}
