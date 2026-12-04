"use client";

import type { ReadinessResult } from "@/lib/types";

const BAND_COLORS: Record<ReadinessResult["band"], string> = {
  Ready: "bg-emerald-600",
  Workable: "bg-lime-600",
  Challenging: "bg-amber-500",
  Hard: "bg-red-600",
};

export default function ScoreCard(props: { readiness: ReadinessResult }) {
  const { score, band, drivers } = props.readiness;
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-lg font-bold text-stone-800">Migration Readiness</h2>
      <div className="flex items-center gap-4">
        <div className="text-5xl font-extrabold text-stone-800">{score}</div>
        <div>
          <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold text-white ${BAND_COLORS[band]}`}>
            {band}
          </span>
          <div className="mt-1 text-xs text-stone-500">out of 100 — higher means an easier move</div>
        </div>
      </div>
      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-stone-200">
        <div className={`h-full ${BAND_COLORS[band]}`} style={{ width: `${score}%` }} />
      </div>
      <ul className="mt-4 space-y-1 text-sm text-stone-700">
        {drivers.map((d, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-orange-700">•</span>
            <span>{d}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
