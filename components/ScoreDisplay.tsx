import type { Neighborhood } from "@/utils/scoring";
import { commuteTypeLabel, formatVisitedLabel } from "@/utils/scoring";

type ScoreDisplayProps = {
  row: Neighborhood;
  overall: number;
  isTop: boolean;
};

function fmt(n: number) {
  return Number.isFinite(n) ? n.toFixed(1) : "—";
}

export function ScoreDisplay({ row, overall, isTop }: ScoreDisplayProps) {
  const hasNotes = row.notes.trim().length > 0;
  const visitedLine =
    row.visited && row.lastVisitedAt ? formatVisitedLabel(row.lastVisitedAt) : null;

  return (
    <article
      className={`rounded-2xl border p-4 transition-colors sm:p-5 ${
        isTop
          ? "border-emerald-500/40 bg-emerald-950/15"
          : "border-zinc-700/80 bg-zinc-900/35"
      }`}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 gap-3">
          {row.photoDataUrl ? (
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={row.photoDataUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          ) : null}
          <div className="min-w-0">
          <h3 className="text-lg font-semibold text-zinc-100">
            {row.name.trim() || "Untitled"}
          </h3>
          {visitedLine ? <p className="mt-0.5 text-xs text-zinc-500">{visitedLine}</p> : null}
          <p className="mt-1 text-xs text-zinc-500">{commuteTypeLabel(row.commuteType)}</p>
          {row.description.trim() ? (
            <p className="mt-1 text-sm text-zinc-500 line-clamp-2">{row.description.trim()}</p>
          ) : null}
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Overall</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-emerald-400/95">
            {fmt(overall)}
          </p>
        </div>
      </div>

      {row.visited && !visitedLine ? (
        <span className="mb-2 inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300">
          Visited
        </span>
      ) : null}

      {hasNotes ? (
        <p className="mb-3 line-clamp-2 text-sm text-zinc-500">{row.notes.trim()}</p>
      ) : null}

      <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        <div className="rounded-lg bg-zinc-950/60 px-2 py-2">
          <dt className="text-[10px] uppercase tracking-wide text-zinc-500">Vibe</dt>
          <dd className="font-mono font-semibold text-zinc-200">{row.vibe}</dd>
        </div>
        <div className="rounded-lg bg-zinc-950/60 px-2 py-2">
          <dt className="text-[10px] uppercase tracking-wide text-zinc-500">Safety</dt>
          <dd className="font-mono font-semibold text-zinc-200">{row.safety}</dd>
        </div>
        <div className="rounded-lg bg-zinc-950/60 px-2 py-2">
          <dt className="text-[10px] uppercase tracking-wide text-zinc-500">Commute</dt>
          <dd className="font-mono font-semibold text-zinc-200">{row.commuteUcla}</dd>
        </div>
        <div className="rounded-lg bg-zinc-950/60 px-2 py-2">
          <dt className="text-[10px] uppercase tracking-wide text-zinc-500">Afford.</dt>
          <dd className="font-mono font-semibold text-zinc-200">{row.affordability}</dd>
        </div>
      </dl>
    </article>
  );
}
