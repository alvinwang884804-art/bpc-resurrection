import type { Landscape, MappingItem, ReadinessResult } from "./types";

interface Adjustment {
  value: number;
  label: string;
}

export function scoreReadiness(
  l: Landscape,
  items: MappingItem[]
): ReadinessResult {
  const adjustments: Adjustment[] = [];

  // Direct items: +2 each, max +16
  const directCount = items.filter((i) => i.status === "direct").length;
  const directAdj = Math.min(directCount * 2, 16);
  if (directAdj !== 0) {
    adjustments.push({ value: directAdj, label: `${directCount} direct mapping(s) (+${directAdj} pts)` });
  }

  // Gap items: -3 each, max -18
  const gapCount = items.filter((i) => i.status === "gap").length;
  const gapAdj = Math.max(gapCount * -3, -18);
  if (gapAdj !== 0) {
    adjustments.push({ value: gapAdj, label: `${gapCount} gap(s) (${gapAdj} pts)` });
  }

  // Redesign items beyond first 4: -1 each, max -8
  const redesignCount = items.filter((i) => i.status === "redesign").length;
  const excessRedesign = Math.max(redesignCount - 4, 0);
  const redesignAdj = Math.max(excessRedesign * -1, -8);
  if (redesignAdj !== 0) {
    adjustments.push({
      value: redesignAdj,
      label: `${redesignCount} redesign items (${excessRedesign} beyond first 4, ${redesignAdj} pts)`,
    });
  }

  // Source system
  let sourceAdj = 0;
  let sourceLabel = "";
  if (l.sourceSystem === "S/4HANA") { sourceAdj = 12; sourceLabel = "Source system S/4HANA (+12 pts)"; }
  else if (l.sourceSystem === "BW") { sourceAdj = 2; sourceLabel = "Source system BW (+2 pts)"; }
  else if (l.sourceSystem === "Mixed / other") { sourceAdj = 0; sourceLabel = "Source system Mixed/other (0 pts)"; }
  else if (l.sourceSystem === "ECC") { sourceAdj = -15; sourceLabel = "Source system ECC (-15 pts)"; }
  if (sourceAdj !== 0) {
    adjustments.push({ value: sourceAdj, label: sourceLabel });
  }

  // Version
  let versionAdj = 0;
  let versionLabel = "";
  if (l.bpcVersion === "11.1") { versionAdj = 6; versionLabel = "BPC version 11.1 (+6 pts)"; }
  else if (l.bpcVersion === "11.0") { versionAdj = 2; versionLabel = "BPC version 11.0 (+2 pts)"; }
  else if (l.bpcVersion === "10.1 NW") { versionAdj = 0; versionLabel = "BPC version 10.1 NW (0 pts)"; }
  else if (l.bpcVersion === "10.1 MS") { versionAdj = -10; versionLabel = "BPC version 10.1 MS (-10 pts)"; }
  if (versionAdj !== 0) {
    adjustments.push({ value: versionAdj, label: versionLabel });
  }

  // Script logic: -1 per full 10 files, max -10
  const scriptAdj = Math.max(Math.floor(l.scriptLogicCount / 10) * -1, -10);
  if (scriptAdj !== 0) {
    adjustments.push({
      value: scriptAdj,
      label: `${l.scriptLogicCount} script logic files (${scriptAdj} pts)`,
    });
  }

  // Custom models: -2 each, max -8
  const customAdj = Math.max(l.customModels * -2, -8);
  if (customAdj !== 0) {
    adjustments.push({
      value: customAdj,
      label: `${l.customModels} custom model(s) (${customAdj} pts)`,
    });
  }

  // Reports + input schedules: -1 per full 25, max -6
  const artifactAdj = Math.max(
    Math.floor((l.reports + l.inputSchedules) / 25) * -1,
    -6
  );
  if (artifactAdj !== 0) {
    adjustments.push({
      value: artifactAdj,
      label: `${l.reports + l.inputSchedules} reports+input schedules (${artifactAdj} pts)`,
    });
  }

  // Data volume
  let volumeAdj = 0;
  let volumeLabel = "";
  if (l.dataVolumeBand === ">1 TB") { volumeAdj = -5; volumeLabel = "Data volume >1 TB (-5 pts)"; }
  else if (l.dataVolumeBand === "100 GB-1 TB") { volumeAdj = -2; volumeLabel = "Data volume 100 GB-1 TB (-2 pts)"; }
  if (volumeAdj !== 0) {
    adjustments.push({ value: volumeAdj, label: volumeLabel });
  }

  // Users
  let userAdj = 0;
  let userLabel = "";
  if (l.userCountBand === ">500") { userAdj = -3; userLabel = "User count >500 (-3 pts)"; }
  else if (l.userCountBand === "100-500") { userAdj = -1; userLabel = "User count 100-500 (-1 pts)"; }
  if (userAdj !== 0) {
    adjustments.push({ value: userAdj, label: userLabel });
  }

  const total = adjustments.reduce((sum, a) => sum + a.value, 0);
  const raw = 55 + total;
  const score = Math.max(0, Math.min(100, raw));

  let band: ReadinessResult["band"];
  if (score >= 75) band = "Ready";
  else if (score >= 50) band = "Workable";
  else if (score >= 30) band = "Challenging";
  else band = "Hard";

  // Top 3 positive and top 3 negative drivers actually applied
  const positives = adjustments
    .filter((a) => a.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 3)
    .map((a) => a.label);

  const negatives = adjustments
    .filter((a) => a.value < 0)
    .sort((a, b) => a.value - b.value)
    .slice(0, 3)
    .map((a) => a.label);

  const drivers = [...positives, ...negatives];

  return { score, band, drivers };
}
