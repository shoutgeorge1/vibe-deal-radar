"use client";

import type { NeighborhoodDraft } from "@/utils/scoring";

type NeighborhoodCardProps = {
  data: NeighborhoodDraft;
  onChange: (next: NeighborhoodDraft) => void;
  onRemove: () => void;
};

function clampSlider(n: number) {
  return Math.min(5, Math.max(1, Math.round(n)));
}

function mapsUrlForNeighborhood(name: string) {
  const q = `${name.trim() || "Los Angeles"} Los Angeles`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

function SliderRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-base font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
        <span className="font-mono text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
          {value}
        </span>
      </div>
      <div className="relative h-3 rounded-full bg-zinc-200 dark:bg-zinc-700">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-[width] duration-200 ease-out"
          style={{ width: `${((value - 1) / 4) * 100}%` }}
        />
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={value}
          onChange={(e) => onChange(clampSlider(Number(e.target.value)))}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label={label}
        />
      </div>
    </div>
  );
}

export function NeighborhoodCard({ data, onChange, onRemove }: NeighborhoodCardProps) {
  const patch = (partial: Partial<NeighborhoodDraft>) => onChange({ ...data, ...partial });

  return (
    <div
      className={`rounded-2xl border bg-white p-5 shadow-md shadow-zinc-200/40 transition-all duration-200 hover:scale-[1.005] hover:shadow-lg hover:shadow-zinc-300/45 dark:bg-zinc-900 dark:shadow-black/25 dark:hover:shadow-black/40 ${
        data.visited
          ? "border-emerald-400/50 ring-1 ring-emerald-400/30 dark:border-emerald-600/40 dark:ring-emerald-500/20"
          : "border-zinc-200/90 dark:border-zinc-800"
      }`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <label className="block flex-1">
          <span className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Neighborhood
          </span>
          <input
            type="text"
            value={data.name}
            onChange={(e) => patch({ name: e.target.value })}
            placeholder="e.g. Palms"
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-lg text-zinc-900 placeholder:text-zinc-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </label>
        <button
          type="button"
          onClick={onRemove}
          className="mt-7 shrink-0 rounded-xl border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-zinc-600 dark:text-zinc-400 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-300"
        >
          Remove
        </button>
      </div>

      <a
        href={mapsUrlForNeighborhood(data.name)}
        target="_blank"
        rel="noopener noreferrer"
        className="mb-5 flex w-full items-center justify-center rounded-2xl bg-zinc-900 py-3.5 text-base font-semibold text-white shadow-md transition-all hover:bg-zinc-800 hover:shadow-lg active:scale-[0.99] dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
      >
        Open in Maps
      </a>

      <div className="mb-5 flex flex-col gap-3">
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-800/50">
          <input
            type="checkbox"
            checked={data.visited}
            onChange={(e) => patch({ visited: e.target.checked })}
            className="h-5 w-5 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
          />
          <span className="text-base font-medium text-zinc-800 dark:text-zinc-200">Visited</span>
        </label>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-800/50">
          <input
            type="checkbox"
            checked={data.dealSpotted}
            onChange={(e) => patch({ dealSpotted: e.target.checked })}
            className="h-5 w-5 rounded border-zinc-300 text-violet-600 focus:ring-violet-500"
          />
          <span className="text-base font-medium text-zinc-800 dark:text-zinc-200">
            💸 Saw a deal here
          </span>
        </label>
      </div>

      <div className="mb-6 space-y-6">
        <SliderRow label="Coffee shops" value={data.coffee} onChange={(v) => patch({ coffee: v })} />
        <SliderRow label="Restaurants" value={data.restaurants} onChange={(v) => patch({ restaurants: v })} />
        <SliderRow label="Bars / energy" value={data.bars} onChange={(v) => patch({ bars: v })} />
        <SliderRow label="Safety / cleanliness" value={data.safety} onChange={(v) => patch({ safety: v })} />
        <SliderRow label="Parking ease" value={data.parking} onChange={(v) => patch({ parking: v })} />
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Avg rent ($)
          </span>
          <input
            type="number"
            min={0}
            step={50}
            value={data.avgRent || ""}
            onChange={(e) => patch({ avgRent: Number(e.target.value) || 0 })}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-lg tabular-nums text-zinc-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Listing count
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={data.listingCount || ""}
            onChange={(e) => patch({ listingCount: Number(e.target.value) || 0 })}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-lg tabular-nums text-zinc-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </label>
        <label className="block sm:col-span-1">
          <span className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Miles to UCLA
          </span>
          <input
            type="number"
            min={0}
            step={0.1}
            value={data.distanceToUcla || ""}
            onChange={(e) => patch({ distanceToUcla: Number(e.target.value) || 0 })}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-lg tabular-nums text-zinc-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Field notes
        </span>
        <textarea
          value={data.notes}
          onChange={(e) => patch({ notes: e.target.value })}
          placeholder="What did you notice walking this area? (buildings, vibe, parking, people, deals)"
          rows={3}
          className="w-full resize-y rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
      </label>
    </div>
  );
}
