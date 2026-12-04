"use client";

import { useMemo, useState } from "react";
import IntakeForm from "@/components/IntakeForm";
import ScoreCard from "@/components/ScoreCard";
import MappingTable from "@/components/MappingTable";
import PlanView from "@/components/PlanView";
import type { Landscape } from "@/lib/types";
import { sampleLandscape } from "@/lib/sample";
import { getMaintenanceFact } from "@/lib/maintenance";
import { mapLandscape } from "@/lib/mapping";
import { scoreReadiness } from "@/lib/readiness";
import { generatePlan } from "@/lib/plan";
import { buildPlainTextPlan } from "@/lib/export";

export default function Home() {
  const [landscape, setLandscape] = useState<Landscape>(sampleLandscape);
  const [copied, setCopied] = useState(false);

  const items = useMemo(() => mapLandscape(landscape), [landscape]);
  const readiness = useMemo(() => scoreReadiness(landscape, items), [landscape, items]);
  const plan = useMemo(() => generatePlan(landscape, items), [landscape, items]);
  const exportText = useMemo(
    () => buildPlainTextPlan(landscape, items, readiness, plan),
    [landscape, items, readiness, plan]
  );
  const fact = getMaintenanceFact(landscape.bpcVersion);

  async function copyPlan() {
    try {
      await navigator.clipboard.writeText(exportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.getElementById("export-text") as HTMLTextAreaElement | null;
      if (el) {
        el.select();
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  }

  const bannerCls =
    fact.status === "ended"
      ? "border-red-300 bg-red-50 text-red-900"
      : fact.status === "ending"
        ? "border-amber-300 bg-amber-50 text-amber-900"
        : "border-stone-300 bg-stone-100 text-stone-800";

  return (
    <main className="mx-auto max-w-7xl px-4 py-6" style={{ background: "#FAF6EF" }}>
      <header className="mb-5">
        <h1 className="text-3xl font-extrabold" style={{ color: "#2B2B2B" }}>
          BPC Resurrection
        </h1>
        <p className="mt-1 text-stone-600">
          Bring your SAP BPC workload back to life: map it to S/4HANA Group Reporting and SAC
          Planning, score your readiness, and get a phased migration plan.
        </p>
        <div className={`mt-3 rounded-lg border px-4 py-3 text-sm ${bannerCls}`}>
          <span className="font-bold">BPC {landscape.bpcVersion} — {fact.headline}.</span>{" "}
          {fact.detail}
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
        <div className="no-print">
          <IntakeForm
            landscape={landscape}
            onChange={setLandscape}
            onReset={() => setLandscape(sampleLandscape)}
          />
        </div>
        <div id="results" className="print-full space-y-5">
          <ScoreCard readiness={readiness} />
          <MappingTable items={items} />
          <PlanView plan={plan} />
          <div className="no-print rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-800">Export Plan</h2>
              <div className="flex gap-2">
                <button
                  onClick={copyPlan}
                  className="rounded-md px-3 py-1.5 text-sm font-semibold text-white"
                  style={{ background: "#C96F4A" }}
                >
                  {copied ? "Copied!" : "Copy plain-text plan"}
                </button>
                <button
                  onClick={() => window.print()}
                  className="rounded-md border border-stone-300 px-3 py-1.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Print view
                </button>
              </div>
            </div>
            <textarea
              id="export-text"
              readOnly
              value={exportText}
              rows={18}
              className="w-full rounded-md border border-stone-300 bg-stone-50 p-3 font-mono text-xs text-stone-800"
            />
          </div>
        </div>
      </div>

      <footer className="mt-6 text-xs text-stone-500">
        Planning-grade estimates for scoping only. Verify maintenance dates in the SAP Product
        Availability Matrix and validate effort in a fit/gap assessment. Sample data is fictional;
        no data leaves your browser.
      </footer>
    </main>
  );
}
