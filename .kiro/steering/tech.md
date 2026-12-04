# Tech — BPC Resurrection

## Stack
- Next.js 16 (App Router) + React 19 + TypeScript (strict).
- Tailwind CSS 4 via @tailwindcss/postcss. No component library.
- Vitest for unit tests of the pure domain logic.
- No database, no API routes, no auth: all state lives in the browser
  (React state seeded from a fictional sample landscape).

## Architecture rules
- Domain logic is pure TypeScript in `src/lib/` with zero React imports:
  `types.ts`, `sample.ts`, `mapping.ts`, `readiness.ts`, `plan.ts`,
  `export.ts`, `maintenance.ts`.
- The UI (`src/app/page.tsx`, `src/components/`) only renders lib outputs
  and edits the landscape object; it never re-implements rules.
- All derived output (mapping, score, plan, export text) is computed by
  pure functions from the landscape, so tests cover the real behaviour.
- Deterministic effort model: person-day ranges derived from artifact
  counts with documented factors; totals are sums, never hand-entered.

## Quality gates
- `npm run build` must pass.
- `npm test` (Vitest) must pass: mapping coverage, score bounds and
  monotonicity sanity, plan totals reconcile, export contains key sections.
- No personal data anywhere; sample company is fictional.
