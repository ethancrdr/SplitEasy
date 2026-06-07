# SplitEasy — Claude context

## Stack
- Next.js 14 App Router, TypeScript strict, Tailwind CSS, Radix UI
- Supabase (PostgreSQL + RLS + Storage + Auth SSR)
- Vitest for unit tests (`npm test`)
- i18n: `src/lib/i18n/dictionaries/en.ts` + `es.ts`

## Vocabulary rule (IMPORTANT)
- **Routes and DB tables** keep the word "trip" (don't rename `/trips`, `trips` table, etc.)
- **UI strings** use "group/grupo" — all user-facing copy was updated in `en.ts`/`es.ts`
- Group types: `trip | household | couple | event | project | other` (column `group_type` on `trips` table)

## Key files
- `src/lib/balance.ts` — canonical balance/split math (largest-remainder, all split modes)
- `src/lib/currency.ts` — `formatMoney()`, zero-decimal currencies (CRC, COP)
- `src/lib/constants.ts` — `CATEGORIES`, `GROUP_TYPES`, `GROUP_TYPE_LABELS/ICONS/DESCRIPTIONS`
- `src/types/index.ts` — `Expense`, `Trip` (has `group_type`), `ExpenseSplit`

## Pending migrations (not yet applied to Supabase)
- `supabase/migrations/00013_group_type.sql` — adds `group_type` column
- `supabase/migrations/00014_receipts_storage.sql` — receipts storage bucket

## Rules
- `npm test` must pass before every commit (22 tests)
- `npm run typecheck && npm run lint` must be clean
- Always work on a feature branch, never commit directly to `main`
- No comments unless the WHY is non-obvious
- No backwards-compat shims or unused exports
