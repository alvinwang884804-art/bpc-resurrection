"use client";

import type { Plan } from "@/lib/types";

export default function PlanView(props: { plan: Plan }) {
  const { phases, totalLow, totalHigh, risks } = props.plan;
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-stone-800">Phased Migration Plan</h2>
      <p className="mb-4 text-sm text-stone-600">
        Total effort:{" "}
        <span className="font-bold text-orange-800">
          {totalLow}–{totalHigh} person-days
        </span>{" "}
        (planning-grade estimate; validate in the Assess phase)
      </p>
      <div className="space-y-5">
        {phases.map((phase, idx) => (
          <div key={phase.name}>
            <div className="mb-2 flex items-baseline justify-between">
              <h3 className="font-bold text-stone-800">
                Phase {idx + 1}: {phase.name}
              </h3>
              <span className="text-sm font-semibold text-orange-800">
                {phase.effortLow}–{phase.effortHigh} person-days
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
                    <th className="py-1.5 pr-3">Task</th>
                    <th className="py-1.5 pr-3">Owner</th>
                    <th className="py-1.5 pr-3">Effort (days)</th>
                    <th className="py-1.5">Depends on</th>
                  </tr>
                </thead>
                <tbody>
                  {phase.tasks.map((t, i) => (
                    <tr key={i} className="border-b border-stone-100">
                      <td className="py-1.5 pr-3 text-stone-800">{t.name}</td>
                      <td className="py-1.5 pr-3 text-stone-600">{t.owner}</td>
                      <td className="py-1.5 pr-3 text-stone-600">
                        {t.effortLow}–{t.effortHigh}
                      </td>
                      <td className="py-1.5 text-stone-600">{t.dependsOn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
      <h3 className="mb-2 mt-6 font-bold text-stone-800">Key Risks</h3>
      <ul className="space-y-1.5 text-sm text-stone-700">
        {risks.map((r, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-red-600">•</span>
            <span>{r}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
