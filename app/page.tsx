"use client";

import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NeighborhoodCard } from "@/components/NeighborhoodCard";
import { ScoreDisplay } from "@/components/ScoreDisplay";
import { TopPick } from "@/components/TopPick";
import {
  type Neighborhood,
  type SortMode,
  calculateOverallScore,
  commuteRank,
  normalizeNeighborhood,
} from "@/utils/scoring";
import { loadPersistedState, savePersistedState } from "@/utils/storage";

function newId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `n-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function emptyRow(): Neighborhood {
  return {
    id: newId(),
    name: "",
    description: "",
    photoDataUrl: null,
    vibe: 3,
    safety: 3,
    commuteUcla: 3,
    affordability: 3,
    notes: "",
    visited: false,
    lastVisitedAt: null,
    commuteType: "unknown",
  };
}

const STARTER_NEIGHBORHOODS: Omit<Neighborhood, "id">[] = [
  {
    name: "Sawtelle",
    description: "Sawtelle Japantown: walkable eats, casual energy, easy to sample in an afternoon.",
    photoDataUrl: null,
    vibe: 4,
    safety: 4,
    commuteUcla: 4,
    affordability: 3,
    notes: "",
    visited: false,
    lastVisitedAt: null,
    commuteType: "unknown",
  },
  {
    name: "Westwood",
    description: "UCLA-adjacent; busy village core, very student-heavy, short hops to campus.",
    photoDataUrl: null,
    vibe: 4,
    safety: 4,
    commuteUcla: 5,
    affordability: 2,
    notes: "",
    visited: false,
    lastVisitedAt: null,
    commuteType: "unknown",
  },
  {
    name: "Palms",
    description: "Dense and central; good transit links, mix of quiet blocks and main roads.",
    photoDataUrl: null,
    vibe: 3,
    safety: 3,
    commuteUcla: 4,
    affordability: 3,
    notes: "",
    visited: false,
    lastVisitedAt: null,
    commuteType: "unknown",
  },
  {
    name: "Mar Vista",
    description: "Mostly residential; calmer side streets, growing restaurant row on Venice.",
    photoDataUrl: null,
    vibe: 3,
    safety: 4,
    commuteUcla: 3,
    affordability: 3,
    notes: "",
    visited: false,
    lastVisitedAt: null,
    commuteType: "unknown",
  },
  {
    name: "Culver City",
    description: "Own downtown and arts scene; more spread out—worth a dedicated visit.",
    photoDataUrl: null,
    vibe: 4,
    safety: 4,
    commuteUcla: 3,
    affordability: 3,
    notes: "",
    visited: false,
    lastVisitedAt: null,
    commuteType: "unknown",
  },
  {
    name: "Brentwood",
    description: "Quieter, tree-lined; farther west—get a feel for pace and distance to UCLA.",
    photoDataUrl: null,
    vibe: 3,
    safety: 4,
    commuteUcla: 2,
    affordability: 2,
    notes: "",
    visited: false,
    lastVisitedAt: null,
    commuteType: "unknown",
  },
];

const SORT_OPTIONS: { id: SortMode; label: string }[] = [
  { id: "score", label: "Highest score" },
  { id: "commute", label: "Best commute" },
  { id: "recent", label: "Recently visited" },
];

export default function Home() {
  const [rows, setRows] = useState<Neighborhood[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>("score");
  const [hydrated, setHydrated] = useState(false);
  const didScroll = useRef(false);

  useEffect(() => {
    startTransition(() => {
      const saved = loadPersistedState();
      if (saved?.rows?.length) {
        setRows(saved.rows.map((r) => normalizeNeighborhood(r)));
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedState({ rows });
  }, [hydrated, rows]);

  const entries = useMemo(() => {
    return rows.map((r) => {
      const row = normalizeNeighborhood(r);
      const overall = calculateOverallScore(row);
      return { row, overall };
    });
  }, [rows]);

  const ranked = useMemo(() => {
    const copy = [...entries];
    if (sortMode === "score") {
      copy.sort((a, b) => b.overall - a.overall);
    } else if (sortMode === "commute") {
      copy.sort((a, b) => {
        const ra = commuteRank(a.row.commuteType);
        const rb = commuteRank(b.row.commuteType);
        if (ra !== rb) return ra - rb;
        return b.overall - a.overall;
      });
    } else {
      copy.sort((a, b) => {
        const ta = a.row.lastVisitedAt ? new Date(a.row.lastVisitedAt).getTime() : null;
        const tb = b.row.lastVisitedAt ? new Date(b.row.lastVisitedAt).getTime() : null;
        if (ta !== null && tb !== null && ta !== tb) return tb - ta;
        if (ta !== null && tb === null) return -1;
        if (ta === null && tb !== null) return 1;
        return b.overall - a.overall;
      });
    }
    return copy;
  }, [entries, sortMode]);

  const first = ranked[0];
  const second = ranked[1];
  const topId = first?.row.id;

  useEffect(() => {
    if (!hydrated || didScroll.current) return;
    const el = document.getElementById("scout-top");
    if (!el) return;
    didScroll.current = true;
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [hydrated, first?.row.id]);

  const updateRow = useCallback((id: string, next: Neighborhood) => {
    setRows((prev) => prev.map((r) => (r.id === id ? normalizeNeighborhood(next) : r)));
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const addRow = useCallback(() => {
    setRows((prev) => [...prev, emptyRow()]);
  }, []);

  const loadStarters = useCallback(() => {
    setRows(STARTER_NEIGHBORHOODS.map((n) => ({ ...n, id: newId() })));
  }, []);

  const showEmpty = hydrated && rows.length === 0;
  const showMain = hydrated && rows.length > 0;

  const rankCaption =
    sortMode === "score"
      ? "Sorted by overall score (average of the four sliders)."
      : sortMode === "commute"
        ? "Sorted by commute clarity: direct bus first, then not checked, then transfer. Ties use overall score."
        : "Places you visited recently first; no visit date goes to the bottom.";

  return (
    <div className="min-h-full bg-zinc-950 pb-20">
      <div className="mx-auto max-w-lg px-4 py-8 sm:max-w-xl sm:px-5 sm:py-10">
        <header className="mb-8">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
            Neighborhood Scout
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            This app helps me scout neighborhoods now so I know where to apartment hunt later.
          </p>
          <p className="mt-4 text-xs font-medium uppercase tracking-[0.15em] text-zinc-600">
            UCLA planning · Los Angeles
          </p>
        </header>

        {showEmpty ? (
          <div className="mb-10 rounded-2xl border border-dashed border-zinc-700 px-5 py-12 text-center">
            <p className="text-sm leading-relaxed text-zinc-400">
              Load the starter list or add your own neighborhoods. Update scores anytime—especially
              after a visit.
            </p>
            <button
              type="button"
              onClick={loadStarters}
              className="mt-6 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500 sm:w-auto sm:px-8"
            >
              Load starter neighborhoods
            </button>
          </div>
        ) : null}

        {showMain && first ? (
          <TopPick
            primary={{
              name: first.row.name,
              overall: first.overall,
              photoDataUrl: first.row.photoDataUrl,
            }}
            backup={
              second
                ? {
                    name: second.row.name,
                    overall: second.overall,
                    photoDataUrl: second.row.photoDataUrl,
                  }
                : null
            }
          />
        ) : null}

        {showMain ? (
          <>
            <div className="mb-6 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={addRow}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900/50 px-4 py-3 text-sm font-medium text-zinc-200 hover:bg-zinc-800 sm:w-auto"
              >
                + Add neighborhood
              </button>
            </div>

            <section aria-label="Sort list" className="mb-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                List order
              </p>
              <div className="flex flex-col gap-1 rounded-xl border border-zinc-700 bg-zinc-900/50 p-1 sm:flex-row">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortMode(opt.id)}
                    className={`rounded-lg px-3 py-2.5 text-center text-xs font-semibold sm:flex-1 sm:text-sm ${
                      sortMode === opt.id
                        ? "bg-emerald-600 text-white"
                        : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </section>

            <section aria-label="Neighborhoods" className="mb-12 space-y-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Your list
              </h2>
              {ranked.map(({ row }) => (
                <NeighborhoodCard
                  key={row.id}
                  data={row}
                  onChange={(next) => updateRow(row.id, next)}
                  onRemove={() => removeRow(row.id)}
                />
              ))}
            </section>

            <section aria-label="Ranked">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Ranking
              </h2>
              <p className="mb-4 text-xs text-zinc-600">{rankCaption}</p>
              <div className="space-y-4">
                {ranked.map(({ row, overall }) => (
                  <ScoreDisplay
                    key={row.id}
                    row={row}
                    overall={overall}
                    isTop={row.id === topId && ranked.length > 0}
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
