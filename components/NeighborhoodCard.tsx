"use client";

import { useRef, useState } from "react";
import {
  type CommuteType,
  type Neighborhood,
  commuteTypeLabel,
  formatVisitedLabel,
} from "@/utils/scoring";
import { compressImageToDataUrl } from "@/utils/imageResize";

type NeighborhoodCardProps = {
  data: Neighborhood;
  onChange: (next: Neighborhood) => void;
  onRemove: () => void;
};

function clamp(n: number) {
  return Math.min(5, Math.max(1, Math.round(n)));
}

function mapsUrl(name: string) {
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
    <div className="space-y-2 py-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-zinc-300">{label}</span>
        <span className="font-mono text-base font-semibold tabular-nums text-zinc-100">{value}</span>
      </div>
      <div className="relative flex min-h-[44px] items-center">
        <div className="relative h-4 w-full rounded-full bg-zinc-800">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-emerald-500/80 transition-[width] duration-200 ease-out"
            style={{ width: `${((value - 1) / 4) * 100}%` }}
          />
        </div>
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className="absolute inset-0 h-full min-h-[44px] w-full cursor-pointer opacity-0"
          aria-label={label}
        />
      </div>
    </div>
  );
}

const COMMUTE_OPTIONS: CommuteType[] = ["direct", "transfer", "unknown"];

export function NeighborhoodCard({ data, onChange, onRemove }: NeighborhoodCardProps) {
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const patch = (partial: Partial<Neighborhood>) => onChange({ ...data, ...partial });

  const visitedLine =
    data.visited && data.lastVisitedAt ? formatVisitedLabel(data.lastVisitedAt) : null;

  function quickNote() {
    const el = notesRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    requestAnimationFrame(() => {
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    });
  }

  async function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file?.type.startsWith("image/")) return;
    setPhotoBusy(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      patch({ photoDataUrl: dataUrl });
    } catch {
      /* ignore */
    } finally {
      setPhotoBusy(false);
    }
  }

  return (
    <div
      className={`rounded-2xl border p-5 transition-colors ${
        data.visited
          ? "border-emerald-500/35 bg-emerald-950/20"
          : "border-zinc-700/80 bg-zinc-900/40"
      }`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500">
              Name
            </span>
            <input
              type="text"
              value={data.name}
              onChange={(e) => patch({ name: e.target.value })}
              placeholder="Neighborhood"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-lg text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
            />
          </label>
          {visitedLine ? (
            <p className="mt-1.5 text-xs text-zinc-500">{visitedLine}</p>
          ) : null}
          <a
            href={mapsUrl(data.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-sm text-emerald-500/90 underline-offset-2 hover:text-emerald-400 hover:underline"
          >
            Open in Maps
          </a>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs font-medium text-zinc-400 hover:border-red-900/50 hover:bg-red-950/30 hover:text-red-300"
        >
          Remove
        </button>
      </div>

      <label className="mb-5 block">
        <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500">
          Short description
        </span>
        <textarea
          value={data.description}
          onChange={(e) => patch({ description: e.target.value })}
          placeholder="What stands out? (food, calm, trees, etc.)"
          rows={2}
          className="w-full resize-y rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
        />
      </label>

      <div className="mb-5">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">Photo</p>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={onPickPhoto}
        />
        {data.photoDataUrl ? (
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element -- user data URL */}
            <img
              src={data.photoDataUrl}
              alt=""
              className="max-h-52 w-full rounded-xl border border-zinc-700 object-cover"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => fileRef.current?.click()}
                className="rounded-lg border border-zinc-600 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50"
              >
                {photoBusy ? "Working…" : "Replace"}
              </button>
              <button
                type="button"
                onClick={() => patch({ photoDataUrl: null })}
                className="rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-500 hover:border-red-900/50 hover:text-red-300"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={photoBusy}
            onClick={() => fileRef.current?.click()}
            className="w-full min-h-[44px] rounded-xl border border-dashed border-zinc-600 px-4 py-3 text-sm font-semibold text-emerald-400/90 hover:border-emerald-500/50 hover:bg-zinc-900 disabled:opacity-50"
          >
            {photoBusy ? "Compressing…" : "Add photo"}
          </button>
        )}
      </div>

      <div className="mb-5">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
          Commute clarity
        </p>
        <div className="flex gap-1 rounded-xl border border-zinc-700 bg-zinc-950 p-1">
          {COMMUTE_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => patch({ commuteType: opt })}
              className={`flex-1 rounded-lg px-2 py-2.5 text-center text-xs font-semibold transition-colors sm:text-sm ${
                data.commuteType === opt
                  ? "bg-emerald-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              {opt === "direct" ? "Direct" : opt === "transfer" ? "Transfer" : "Unknown"}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">{commuteTypeLabel(data.commuteType)}</p>
      </div>

      <div className="mb-5 space-y-4">
        <SliderRow label="Vibe" value={data.vibe} onChange={(v) => patch({ vibe: v })} />
        <SliderRow label="Safety" value={data.safety} onChange={(v) => patch({ safety: v })} />
        <SliderRow
          label="Commute to UCLA (feel)"
          value={data.commuteUcla}
          onChange={(v) => patch({ commuteUcla: v })}
        />
        <SliderRow
          label="Affordability (feel)"
          value={data.affordability}
          onChange={(v) => patch({ affordability: v })}
        />
      </div>

      <label className="mb-5 flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border-2 border-zinc-600 bg-zinc-950/80 px-4 py-3.5 has-[:checked]:border-emerald-500/60 has-[:checked]:bg-emerald-950/30">
        <input
          type="checkbox"
          checked={data.visited}
          onChange={(e) => {
            const checked = e.target.checked;
            patch({
              visited: checked,
              lastVisitedAt: checked ? new Date().toISOString() : null,
            });
          }}
          className="h-6 w-6 shrink-0 rounded border-zinc-500 text-emerald-500 focus:ring-emerald-500"
        />
        <span className="text-base font-semibold text-zinc-100">Visited</span>
      </label>

      <div className="block">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">Notes</span>
          <button
            type="button"
            onClick={quickNote}
            className="rounded-lg border border-zinc-600 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-zinc-800"
          >
            Quick note
          </button>
        </div>
        <textarea
          ref={notesRef}
          value={data.notes}
          onChange={(e) => patch({ notes: e.target.value })}
          placeholder="Impressions for later — quiet blocks, parking, etc."
          rows={3}
          className="w-full resize-y rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
        />
      </div>
    </div>
  );
}
