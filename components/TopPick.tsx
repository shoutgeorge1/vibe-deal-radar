type LineProps = { name: string; overall: number };

function fmt(n: number) {
  return Number.isFinite(n) ? n.toFixed(1) : "—";
}

function Line({ name, overall }: LineProps) {
  const displayName = name.trim() || "Untitled";
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <p className="text-4xl font-semibold tracking-tight text-zinc-50 sm:text-5xl">{displayName}</p>
      <span className="shrink-0 self-start rounded-full bg-zinc-800 px-3 py-1 text-sm font-medium text-zinc-200 sm:self-auto">
        Overall {fmt(overall)}
      </span>
    </div>
  );
}

type TopPickProps = {
  primary: LineProps;
  backup: LineProps | null;
};

export function TopPick({ primary, backup }: TopPickProps) {
  return (
    <div id="scout-top" className="mb-10 scroll-mt-4">
      <section
        aria-label="Top neighborhood"
        className="w-full rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/90 via-zinc-900 to-zinc-950 p-8 shadow-[0_0_40px_-12px_rgba(52,211,153,0.35)] ring-1 ring-emerald-500/20 sm:p-10"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400/90">
          Top neighborhood right now
        </p>
        <div className="mt-4 space-y-3">
          <Line name={primary.name} overall={primary.overall} />
        </div>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400">
          When you have time, walk or drive through and update your notes below.
        </p>
      </section>

      {backup ? (
        <section
          aria-label="Runner up"
          className="mt-4 rounded-2xl border border-zinc-700/80 bg-zinc-900/50 p-4 sm:p-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
            Runner up
          </p>
          <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <p className="text-lg font-medium text-zinc-200 sm:text-xl">
              {backup.name.trim() || "Untitled"}
            </p>
            <p className="font-mono text-sm tabular-nums text-zinc-500">Overall {fmt(backup.overall)}</p>
          </div>
        </section>
      ) : null}
    </div>
  );
}
