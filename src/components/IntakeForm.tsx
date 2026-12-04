"use client";

import type {
  BpcVersion,
  DataVolumeBand,
  FeatureKey,
  Landscape,
  SourceSystem,
  UserCountBand,
} from "@/lib/types";

const FEATURE_LABELS: Record<FeatureKey, string> = {
  currencyTranslation: "Currency translation",
  intercompanyElimination: "Intercompany elimination",
  intercompanyMatching: "Intercompany matching",
  ownershipCalculation: "Ownership calculation",
  journals: "Journals",
  workStatus: "Work status",
  auditTrail: "Audit trails",
  businessProcessFlows: "Business process flows",
  allocations: "Allocations",
  driverBasedPlanning: "Driver-based planning",
};

const inputCls =
  "w-full rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm focus:border-orange-700 focus:outline-none";
const labelCls = "block text-xs font-semibold uppercase tracking-wide text-stone-500 mb-1";

function NumField(props: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <label className={labelCls}>{props.label}</label>
      <input
        type="number"
        min={0}
        className={inputCls}
        value={props.value}
        onChange={(e) => props.onChange(Math.max(0, Number(e.target.value) || 0))}
      />
    </div>
  );
}

export default function IntakeForm(props: {
  landscape: Landscape;
  onChange: (l: Landscape) => void;
  onReset: () => void;
}) {
  const l = props.landscape;
  const set = (patch: Partial<Landscape>) => props.onChange({ ...l, ...patch });
  const setFeature = (key: FeatureKey, value: boolean) =>
    props.onChange({ ...l, features: { ...l.features, [key]: value } });

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-stone-800">BPC Landscape</h2>
        <button
          onClick={props.onReset}
          className="rounded-md border border-orange-700 px-3 py-1 text-xs font-semibold text-orange-800 hover:bg-orange-50"
        >
          Reset to sample
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className={labelCls}>Company (fictional sample)</label>
          <input
            className={inputCls}
            value={l.companyName}
            onChange={(e) => set({ companyName: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>BPC version</label>
            <select
              className={inputCls}
              value={l.bpcVersion}
              onChange={(e) => set({ bpcVersion: e.target.value as BpcVersion })}
            >
              <option value="11.1">11.1 (BW/4HANA)</option>
              <option value="11.0">11.0 (BW/4HANA)</option>
              <option value="10.1 NW">10.1 NetWeaver</option>
              <option value="10.1 MS">10.1 Microsoft</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Source system</label>
            <select
              className={inputCls}
              value={l.sourceSystem}
              onChange={(e) => set({ sourceSystem: e.target.value as SourceSystem })}
            >
              <option value="S/4HANA">S/4HANA</option>
              <option value="ECC">ECC</option>
              <option value="BW">BW</option>
              <option value="Mixed / other">Mixed / other</option>
            </select>
          </div>
        </div>

        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={l.consolidationModel}
              onChange={(e) => set({ consolidationModel: e.target.checked })}
            />
            Consolidation model
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={l.planningModel}
              onChange={(e) => set({ planningModel: e.target.checked })}
            />
            Planning model
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumField label="Custom models" value={l.customModels} onChange={(n) => set({ customModels: n })} />
          <NumField label="Dimensions" value={l.dimensions} onChange={(n) => set({ dimensions: n })} />
          <NumField label="Script logic files" value={l.scriptLogicCount} onChange={(n) => set({ scriptLogicCount: n })} />
          <NumField label="Data Manager packages" value={l.dataManagerPackages} onChange={(n) => set({ dataManagerPackages: n })} />
          <NumField label="Reports" value={l.reports} onChange={(n) => set({ reports: n })} />
          <NumField label="Input schedules" value={l.inputSchedules} onChange={(n) => set({ inputSchedules: n })} />
        </div>

        <div>
          <label className={labelCls}>Features in use</label>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            {(Object.keys(FEATURE_LABELS) as FeatureKey[]).map((key) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={l.features[key]}
                  onChange={(e) => setFeature(key, e.target.checked)}
                />
                {FEATURE_LABELS[key]}
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Data volume</label>
            <select
              className={inputCls}
              value={l.dataVolumeBand}
              onChange={(e) => set({ dataVolumeBand: e.target.value as DataVolumeBand })}
            >
              <option value="<10 GB">&lt;10 GB</option>
              <option value="10-100 GB">10–100 GB</option>
              <option value="100 GB-1 TB">100 GB–1 TB</option>
              <option value=">1 TB">&gt;1 TB</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Users</label>
            <select
              className={inputCls}
              value={l.userCountBand}
              onChange={(e) => set({ userCountBand: e.target.value as UserCountBand })}
            >
              <option value="<25">&lt;25</option>
              <option value="25-100">25–100</option>
              <option value="100-500">100–500</option>
              <option value=">500">&gt;500</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
