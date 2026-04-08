type ZoneLineProps = {
  name: string;
  total: number;
};

function fmt(n: number) {
  return Number.isFinite(n) ? n.toFixed(1) : "—";
}

function ZoneLine({ name, total }: ZoneLineProps) {
  const displayName = name.trim() || "Untitled zone";
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <p className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
        {displayName}
      </p>
      <span className="shrink-0 self-start rounded-full bg-white/80 px-3 py-1 text-sm font-semibold text-violet-900 shadow-sm dark:bg-zinc-800/90 dark:text-violet-100 sm:self-auto">
        Total {fmt(total)}
      </span>
    </div>
  );
}

type TodaysZoneProps = {
  primary: ZoneLineProps;
  backup: ZoneLineProps | null;
};

export function TodaysZone({ primary, backup }: TodaysZoneProps) {
  return (
    <div
      id="todays-zone"
      className="mb-10 scroll-mt-4"
    >
      <section
        aria-label="Today's zone"
        className="w-full rounded-2xl border border-violet-200/60 bg-gradient-to-br from-violet-100/90 via-white to-fuchsia-50/80 p-8 shadow-lg shadow-violet-300/30 ring-1 ring-violet-200/40 transition-all duration-200 [box-shadow:0_0_0_1px_rgba(139,92,246,0.06),0_8px_40px_-12px_rgba(139,92,246,0.35)] hover:shadow-xl hover:shadow-violet-400/25 dark:border-violet-500/25 dark:from-violet-950/90 dark:via-zinc-900 dark:to-fuchsia-950/50 dark:shadow-[0_0_60px_-20px_rgba(139,92,246,0.45)] dark:ring-violet-500/20 sm:p-10"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-700/80 dark:text-violet-300/90">
          Today&apos;s Zone
        </p>
        <div className="mt-4 space-y-4">
          <ZoneLine name={primary.name} total={primary.total} />
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-amber-400 px-3 py-1.5 text-sm font-bold text-amber-950 shadow-sm">
              🔥 Go Here Today
            </span>
          </div>
        </div>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-lg">
          Walk this area for 30–45 minutes. Look for older buildings and &apos;For Rent&apos; signs. Call
          2–3 places max.
        </p>
      </section>

      {backup ? (
        <section
          aria-label="Backup zone"
          className="mt-4 rounded-2xl border border-zinc-200/80 bg-white/90 p-4 shadow-md dark:border-zinc-700 dark:bg-zinc-900/80 sm:p-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            🟡 Backup if not feeling it
          </p>
          <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 sm:text-xl">
              {backup.name.trim() || "Untitled zone"}
            </p>
            <p className="font-mono text-sm tabular-nums text-zinc-600 dark:text-zinc-400">
              Total {fmt(backup.total)}
            </p>
          </div>
        </section>
      ) : null}
    </div>
  );
}
