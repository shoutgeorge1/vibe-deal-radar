import { calculateConfidence } from "@/utils/scoring";

type ScoreDisplayProps = {
  vibe: number;
  deal: number;
  location: number;
  total: number;
  isBest?: boolean;
  name: string;
  notes: string;
  visited: boolean;
  dealSpotted: boolean;
};

function fmt(n: number) {
  return Number.isFinite(n) ? n.toFixed(1) : "—";
}

function confidenceBadge(notes: string, visited: boolean) {
  const score = calculateConfidence(notes, visited);
  if (score >= 2) {
    return (
      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-emerald-800 dark:text-emerald-300/90">
        🟩 High confidence
      </span>
    );
  }
  if (score === 1) {
    return (
      <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-900 dark:text-amber-200/90">
        🟨 Medium confidence
      </span>
    );
  }
  return (
    <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-red-800 dark:text-red-300/90">
      🟥 Low confidence
    </span>
  );
}

export function ScoreDisplay({
  name,
  vibe,
  deal,
  location,
  total,
  isBest,
  notes,
  visited,
  dealSpotted,
}: ScoreDisplayProps) {
  const hasNotes = notes.trim().length > 0;

  return (
    <article
      className={`rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-md shadow-zinc-200/50 transition-all duration-200 hover:scale-[1.01] hover:shadow-lg hover:shadow-zinc-300/40 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/20 dark:hover:shadow-black/40 ${
        isBest ? "ring-2 ring-amber-400/80 ring-offset-2 ring-offset-zinc-50 dark:ring-offset-zinc-950" : ""
      } ${visited ? "border-emerald-300/70 dark:border-emerald-600/50" : ""}`}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
              {name.trim() || "Untitled"}
            </h3>
            {visited ? (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
                Visited
              </span>
            ) : null}
            {dealSpotted ? (
              <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-900 dark:bg-violet-500/20 dark:text-violet-200">
                💸 Deal spotted
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">{confidenceBadge(notes, visited)}</div>
        </div>
        {isBest ? (
          <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
            🔥 Best Zone
          </span>
        ) : null}
      </div>
      {hasNotes ? (
        <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          {notes.trim()}
        </p>
      ) : null}
      <dl className="grid grid-cols-2 gap-3 text-base sm:grid-cols-4 sm:gap-4 sm:text-lg">
        <div className="rounded-xl bg-zinc-50 px-3 py-3 dark:bg-zinc-800/80">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Vibe
          </dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {fmt(vibe)}
          </dd>
        </div>
        <div className="rounded-xl bg-zinc-50 px-3 py-3 dark:bg-zinc-800/80">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Deal
          </dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {fmt(deal)}
          </dd>
        </div>
        <div className="rounded-xl bg-zinc-50 px-3 py-3 dark:bg-zinc-800/80">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Location
          </dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {fmt(location)}
          </dd>
        </div>
        <div className="rounded-xl bg-violet-50 px-3 py-3 dark:bg-violet-950/50">
          <dt className="text-xs font-medium uppercase tracking-wide text-violet-600 dark:text-violet-300">
            Total
          </dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-violet-950 dark:text-violet-100">
            {fmt(total)}
          </dd>
        </div>
      </dl>
    </article>
  );
}
