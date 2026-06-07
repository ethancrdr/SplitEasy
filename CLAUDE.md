# SplitEasy — Claude context

## Stack
- Next.js 14 App Router, TypeScript strict, Tailwind CSS, Radix UI
- Supabase (PostgreSQL + RLS + Storage + Auth SSR)
- Vitest for unit tests (`npm test`)
- i18n: `src/lib/i18n/dictionaries/en.ts` + `es.ts`
- `next-themes` for dark/light/system theme (`useTheme()`)

## Vocabulary rule (IMPORTANT)
- **Routes and DB tables** keep the word "trip" — never rename `/trips`, `trips` table, `trip_id` FK
- **UI strings** use "group/grupo" — all user-facing copy is in `en.ts`/`es.ts`
- Group types: `trip | household | couple | event | project | other` (column `group_type` on `trips` table)

## Key files
- `src/lib/balance.ts` — canonical balance/split math (largest-remainder, all split modes)
- `src/lib/currency.ts` — `formatMoney()`, zero-decimal currencies (CRC, COP)
- `src/lib/constants.ts` — `CATEGORIES`, `GROUP_TYPES`, `GROUP_TYPE_LABELS/ICONS/DESCRIPTIONS`, `CURRENCIES`
- `src/types/index.ts` — `Expense`, `Trip` (has `group_type`), `ExpenseSplit`
- `src/components/ui/primitives.tsx` — `Bezel` (double-bezel card), `Reveal`, `Stagger`, `Eyebrow`
- `src/components/ui/wireframe.tsx` — `Card`, `Avatar`, `AvatarStack`, `BalanceTag`, `SegmentedControl`, `MintButton`, `IconButton`, `EmptyState`
- `src/components/ui/scroll-motion.tsx` — `StackedCards`, `Parallax`, `CountUp` (GSAP-powered)

## CSS theming
All colors must use CSS custom properties from `src/app/globals.css` — never hardcode hex values in components.

Key vars: `--bg`, `--bg-elevated`, `--surface`, `--foreground`, `--foreground-soft`, `--muted`, `--border`, `--primary`, `--primary-dk`, `--primary-soft`, `--destructive`, `--card`, `--card-foreground`

Exception: landing page `StackedCards` cards are intentionally always `bg-white` with hardcoded `text-[#0A0A0A]` — they are "always-light" cards that stay white in dark mode.

## Pending migrations (not yet applied to Supabase)
- `supabase/migrations/00013_group_type.sql` — adds `group_type` column to `trips`
- `supabase/migrations/00014_receipts_storage.sql` — receipts storage bucket
- `supabase/migrations/00015_profile_settings.sql` — adds `default_currency` + `email_notifications` to `profiles`

These must be applied via Supabase dashboard or `supabase db push`.

## Current branch: `fix/correctness-a11y-prod`
Everything committed here — never commit directly to `main`.

## What's done (this branch)
- All dashboard/activity/balances/profile strings → i18n (no hardcoded Spanish/English)
- Profile page: all 5 rows functional (edit name, currency, notifications, theme, sign out)
- Dark mode contrast: all hex colors in wireframe/primitives → CSS vars; `--card`/`--card-foreground` defined
- Landing how-it-works cards: black text enforced on always-white cards
- StackedCards animation: smoothed with `anticipatePin`, z-index stacking, `immediateRender: false`
- Balance correctness: `calculateNetBalances` uses `expense_splits` rows (largest-remainder rounding)
- Non-equal split UI: percentage/exact/shares all have real validated inputs in `AddExpenseDialog`
- Invite 500: surfaces DB error detail in dev; balance card dark-mode contrast fixed
- Landing features: duplicate multi-currency removed, settle/invite visuals clarified

## What's next (priority order)
1. **Apply pending Supabase migrations** (user must do manually)
2. **A11y** — icon-only buttons need `aria-label`; hover-only actions need `focus-within`
3. **Error pages** — `global-error.tsx`, `not-found.tsx`, segment `error.tsx`/`loading.tsx`
4. **Vercel deploy** — connect repo, set env vars (`SUPABASE_*`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SENTRY_DSN`)
5. **PWA icons** — 192×192 and 512×512 PNG in `public/`
6. **Data export** — CSV per group at `src/app/(protected)/trips/[id]/export/route.ts`
7. **Receipt uploads** — Supabase Storage bucket `receipts`, file input in AddExpenseDialog
8. **Email notifications** — Resend is installed but unused

## Rules
- `npm test` must pass before every commit (22 tests)
- `npm run typecheck && npm run lint` must be clean
- Always work on a feature branch, never commit directly to `main`
- No comments unless the WHY is non-obvious
- No backwards-compat shims or unused exports
- Never hardcode user-facing strings — always use `t('key')` from `useT()`
