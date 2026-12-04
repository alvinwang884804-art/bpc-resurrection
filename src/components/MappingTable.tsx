"use client";

import { useState } from "react";
import type { MappingItem, MappingStatus } from "@/lib/types";

type Filter = "all" | "Group Reporting" | "SAC Planning" | "gap";

const STATUS_BADGE: Record<MappingStatus, { label: string; cls: string }> = {
  direct: { label: "Direct equivalent", cls: "bg-emerald-100 text-emerald-800" },
  redesign: { label: "Redesign needed", cls: "bg-amber-100 text-amber-800" },
  gap: { label: "Gap", cls: "bg-red-100 text-red-800" },
};

export default function MappingTable(props: { items: MappingItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = props.items.filter((i) => {
    if (filter === "all") return true;
    if (filter === "gap") return i.status === "gap";
    return i.target === filter || i.target === "Both";
  });
  const counts = {
    direct: props.items.filter((i) => i.status === "direct").length,
    redesign: props.items.filter((i) => i.status === "redesign").length,
    gap: props.items.filter((i) => i.status === "gap").length,
  };
  const chips: { key: Filter; label: string }[] = [
    { key: "all", label: `All (${props.items.length})` },
    { key: "Group Reporting", label: "Group Reporting" },
    { key: "SAC Planning", label: "SAC Planning" },
    { key: "gap", label: `Gaps only (${counts.gap})` },
  ];
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-stone-800">Artifact Mapping</h2>
      <p className="mb-3 text-sm text-stone-600">
        {counts.direct} direct equivalents · {counts.redesign} redesigns · {counts.gap} gaps
      </p>
      <div className="no-print mb-3 flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c.key}
            onClick={() => setFilter(c.key)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              filter === c.key
                ? "bg-orange-700 text-white"
                : "border border-stone-300 text-stone-700 hover:bg-stone-100"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
              <th className="py-2 pr-3">BPC artifact</th>
              <th className="py-2 pr-3">Successor</th>
              <th className="py-2 pr-3">Verdict</th>
              <th className="py-2">Note</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((i) => (
              <tr key={i.id} className="border-b border-stone-100 align-top">
                <td className="py-2 pr-3 font-medium text-stone-800">{i.bpcArtifact}</td>
                <td className="py-2 pr-3">
                  <span className="font-medium text-stone-800">{i.target}:</span>{" "}
                  <span className="text-stone-600">{i.targetArtifact}</span>
                </td>
                <td className="py-2 pr-3">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_BADGE[i.status].cls}`}>
                    {STATUS_BADGE[i.status].label}
                  </span>
                </td>
                <td className="py-2 text-stone-600">{i.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
