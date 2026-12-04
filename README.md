# BPC Resurrection — SAP BPC Migration Planner

Bring a dead SAP BPC landscape back to life. BPC Resurrection inventories an
SAP Business Planning and Consolidation (BPC) landscape, maps every artifact
to its successor — **SAP S/4HANA Finance for Group Reporting** (consolidation)
or **SAP Analytics Cloud (SAC) Planning** — scores migration readiness, and
generates a phased, efforted migration plan (Assess → Design → Build → Test →
Cutover) with risks and a copyable plain-text export.

Built for **Kiroween 2026**, Resurrection category: SAP BPC has no successor
release, and mainstream maintenance has ended or is ending across its lines
(BPC 10.1 for Microsoft ended 30 June 2026; the BPC 11.1 / BW/4HANA 2.0 line
ended 31 December 2025; BPC 10.1 for NetWeaver ends 31 December 2027). SAP's
stated successors are Group Reporting for consolidation and SAC for planning.
Verify current dates in the SAP Product Availability Matrix (PAM).

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # Vitest suite (mapping, readiness, plan, export)
npm run build   # production build
npm start       # serve the production build
```

No database, no login, no API keys. The fictional sample landscape
("Northwind Manufacturing", BPC 11.1) is preloaded so the full output is
visible on first load; edit any field and everything recomputes instantly.

## Demo walkthrough (2 minutes)

1. Open the app: the sample landscape already shows a readiness score,
   a 18-row artifact mapping, and a five-phase plan with a total effort range.
2. Read the maintenance banner for BPC 11.1 (ended 31 December 2025).
3. In the mapping table, filter to **Gaps only** — work status has no direct
   Group Reporting equivalent; the note gives the workaround.
4. Change the source system to **ECC**: a new gap appears (Group Reporting
   needs S/4HANA Finance), the score drops, and a conversion risk is added.
5. Switch the version to **10.1 MS**: the platform gap appears and the
   readiness band falls again.
6. Scroll to **Export Plan**, copy the plain-text plan, or use Print view.
7. **Reset to sample** restores the starting point.

## Architecture

- `src/lib/` — pure, framework-free domain logic (unit-tested):
  `types.ts`, `sample.ts`, `maintenance.ts` (per-version maintenance facts),
  `mapping.ts` (rules-based BPC → Group Reporting / SAC mapping),
  `readiness.ts` (0–100 score with drivers), `plan.ts` (phased plan +
  effort model + risks), `export.ts` (plain-text plan).
- `src/components/` + `src/app/page.tsx` — React UI that only renders lib
  outputs and edits the landscape object.
- `.kiro/` — steering docs, EARS requirements, design, and task list.

Effort figures are planning-grade person-day ranges derived from artifact
counts with documented factors — a scoping aid, not a quote.

## How Kiro was used (honest note)

The project was built spec-first with Kiro: steering docs, EARS-style
requirements, a detailed design (data model, mapping rule table, readiness
formula, effort model), and a task list live in `.kiro/`. Kiro CLI then
implemented the domain library (`src/lib/`), the full Vitest suite, and the
app shell (layout + global styles) against that spec. Repeated Kiro CLI
connection resets interrupted the session before the page components were
written, so the remaining UI components and this README were completed by
hand to the same spec, with one small fix to the mapping rules (input
schedules now require a planning model) to make the Kiro-written test suite
pass 58/58. Build logs (`kiro-build*.log`) are kept in the repo root as
evidence of exactly what Kiro produced.

## Licence

MIT — see LICENSE.
