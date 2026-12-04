# Requirements — BPC Resurrection

EARS-style requirements. "System" = the BPC Resurrection web app.

## R1 Landscape intake
- R1.1 WHEN the app loads, THE SYSTEM SHALL preload the fictional sample
  landscape (Northwind Manufacturing, BPC 11.1, consolidation + planning)
  so the full output is visible with no input.
- R1.2 THE SYSTEM SHALL let the user edit: BPC version (10.1 NW, 10.1 MS,
  11.0, 11.1); consolidation model on/off; planning model on/off; custom
  model count; dimension count; script logic count; Data Manager package
  count; report count; input schedule count; feature toggles (currency
  translation, intercompany elimination, intercompany matching, ownership
  calculation, journals, work status, audit trail, business process flows,
  allocations, driver-based planning); data volume band; user count band;
  source system (ECC, S/4HANA, BW, Mixed / other).
- R1.3 WHEN any field changes, THE SYSTEM SHALL recompute mapping, score,
  plan, and export text immediately.
- R1.4 THE SYSTEM SHALL provide a reset-to-sample button restoring R1.1.

## R2 Maintenance urgency
- R2.1 THE SYSTEM SHALL display the mainstream-maintenance status for the
  selected BPC version (10.1 MS ended 2026-06-30; 11.1/BW4HANA 2.0 line
  ended 2025-12-31; 10.1 NW ends 2027-12-31 with optional extended
  maintenance to 2030; 11.0 aligned with its BW/4HANA platform), with a
  note to verify in the SAP Product Availability Matrix.

## R3 Mapping engine
- R3.1 THE SYSTEM SHALL map every in-scope BPC artifact/feature to a
  Group Reporting equivalent, a SAC Planning equivalent, or both.
- R3.2 EACH mapping item SHALL carry a status of direct equivalent,
  redesign needed, or gap (with a workaround note for gaps).
- R3.3 IF the source system is ECC, THEN THE SYSTEM SHALL include a gap
  item stating Group Reporting requires S/4HANA Finance, with the
  workaround (S/4HANA conversion first, or interim data integration).
- R3.4 THE SYSTEM SHALL only include items relevant to the landscape
  (e.g., no SAC planning items when no planning model exists).

## R4 Readiness score
- R4.1 THE SYSTEM SHALL compute a readiness score from 0 to 100 from the
  mapping mix, artifact counts, version, and source system.
- R4.2 THE SYSTEM SHALL explain the score with its main positive and
  negative drivers in plain language.

## R5 Phased plan
- R5.1 THE SYSTEM SHALL generate five phases (Assess, Design, Build,
  Test, Cutover), each with concrete tasks, an owner role, a person-day
  effort range, and dependencies.
- R5.2 THE SYSTEM SHALL scale effort by artifact counts (models, script
  logic, Data Manager packages, reports, input schedules, users, data
  volume) and SHALL show a total effort range equal to the phase sum.
- R5.3 THE SYSTEM SHALL list key risks derived from gaps, version
  urgency, and source-system constraints.
- R5.4 IF a feature is unused, THEN its build tasks SHALL NOT appear
  (e.g., no ICMR task without intercompany matching).

## R6 Export
- R6.1 THE SYSTEM SHALL provide a copyable plain-text version of the full
  plan (landscape summary, score, mapping, phases, risks).
- R6.2 THE SYSTEM SHALL provide a print-friendly view of the results.

## R7 Quality
- R7.1 THE SYSTEM SHALL pass `npm run build` and the Vitest suite.
- R7.2 THE SYSTEM SHALL contain no personal data; sample data is fictional.
