# SplitEasy — Project Context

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

## Directory structure
```
src/
  app/
    (protected)/          # Auth-gated routes
      dashboard/          # DashboardClient.tsx
      trips/[id]/         # TripDetailClient, AddExpenseDialog, expense-actions.ts, settle/
      trips/new/          # Create group form
      balances/           # BalancesClient.tsx
      activity/           # ActivityClient.tsx (shows expenses + settlements)
      profile/            # ProfileClient.tsx
    api/
      trips/create/       # POST — creates trip, revalidates /dashboard
      invites/create/     # POST — generates invite link
      invites/join/       # POST — joins via token, fires member_joined notifications
    page.tsx              # Landing page
    globals.css           # CSS vars for theming
  components/ui/
    primitives.tsx        # Bezel, Reveal, Stagger, Eyebrow
    wireframe.tsx         # Card, Avatar, AvatarStack, BalanceTag, SegmentedControl, MintButton, IconButton, EmptyState
    scroll-motion.tsx     # StackedCards, Parallax, CountUp (GSAP)
    notifications-panel.tsx  # Bell button + Radix Popover with unread badge
  lib/
    balance.ts            # All split math — use this, don't reimplement
    currency.ts           # formatMoney(), getExchangeRates()
    constants.ts          # CATEGORIES, GROUP_TYPES, CURRENCIES
    supabase/
      client.ts           # createClient() for client components
      server.ts           # createClient() for server components / route handlers
    i18n/
      I18nProvider.tsx    # useT() hook
      dictionaries/en.ts  # All EN strings
      dictionaries/es.ts  # All ES strings
  types/index.ts          # Expense, Trip, ExpenseSplit, Member
supabase/migrations/      # SQL migrations (00001–00016)
```

## Key files
- `src/lib/balance.ts` — canonical balance/split math (largest-remainder, all split modes)
- `src/lib/currency.ts` — `formatMoney()`, zero-decimal currencies (CRC, COP)
- `src/lib/constants.ts` — `CATEGORIES`, `GROUP_TYPES`, `GROUP_TYPE_LABELS/ICONS/DESCRIPTIONS`, `CURRENCIES`
- `src/types/index.ts` — `Expense`, `Trip` (has `group_type`), `ExpenseSplit`
- `src/components/ui/primitives.tsx` — `Bezel` (double-bezel card), `Reveal`, `Stagger`, `Eyebrow`
- `src/components/ui/wireframe.tsx` — `Card`, `Avatar`, `AvatarStack`, `BalanceTag`, `SegmentedControl`, `MintButton`, `IconButton`, `EmptyState`
- `src/components/ui/scroll-motion.tsx` — `StackedCards`, `Parallax`, `CountUp` (GSAP-powered)
- `src/components/ui/notifications-panel.tsx` — `NotificationsPanel` (Radix Popover, client-side fetch)
- `src/app/(protected)/trips/[id]/expense-actions.ts` — `createExpense`, `updateExpense` server actions

## CSS theming
All colors must use CSS custom properties from `src/app/globals.css` — never hardcode hex values in components.

Key vars: `--bg`, `--bg-elevated`, `--surface`, `--foreground`, `--foreground-soft`, `--muted`, `--border`, `--primary`, `--primary-dk`, `--primary-soft`, `--destructive`, `--card`, `--card-foreground`

Exception: landing page `StackedCards` cards are intentionally always `bg-white` with hardcoded `text-[#0A0A0A]` — they are "always-light" cards that stay white in dark mode.

## Supabase patterns
- Client components: `import { createClient } from '@/lib/supabase/client'`
- Server components/actions/routes: `import { createClient } from '@/lib/supabase/server'`
- Auth user: `const { data: { user } } = await supabase.auth.getUser()`
- Profile row: `profiles` table — `id`, `full_name`, `avatar_url`, `default_currency`, `email_notifications`
- Notifications row: `notifications` table — `id`, `user_id`, `type`, `data` (JSONB), `read_at`, `created_at`
- Notification types: `member_joined` | `settlement_received` | `expense_added`

## i18n pattern
```tsx
import { useT } from '@/lib/i18n/I18nProvider';
const t = useT();
// Usage:
<h1>{t('dashboard.title')}</h1>
```
Add new keys to BOTH `en.ts` and `es.ts` — they must stay in sync.

## Pending migrations (not yet applied to Supabase)
- `supabase/migrations/00013_group_type.sql` — adds `group_type` column to `trips`
- `supabase/migrations/00014_receipts_storage.sql` — receipts storage bucket
- `supabase/migrations/00015_profile_settings.sql` — adds `default_currency` + `email_notifications` to `profiles`
- `supabase/migrations/00016_notifications.sql` — notifications table + RLS policies

Apply via Supabase dashboard SQL editor or `npx supabase db push`.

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
- **Persistence fix**: `revalidatePath('/dashboard')` on group creation; expense writes moved to server action that revalidates dashboard/activity/balances/trip
- **Expense server action**: `expense-actions.ts` handles create/update + splits + notifications + cache invalidation
- **Notifications table**: migration `00016_notifications.sql` created (pending apply)
- **Notifications on join**: `invites/join` inserts `member_joined` for all existing members
- **Notifications on settlement**: `settle/actions.ts` inserts `settlement_received` for recipient
- **Notifications on expense**: server action inserts `expense_added` for all trip members (excl. payer)
- **NotificationsPanel**: bell button with unread badge, Radix Popover list, marks read on open — desktop sidebar + mobile header
- **Activity feed**: now shows `settlement_recorded` events alongside `expense_added`
- **Settle banner**: expenses tab shows coral/mint banner with "Saldar →" when balance outstanding
- **Dashboard settle CTA**: owes card has mint pill "Saldar →" button linking to `/balances`
- **Real dashboard data**: `src/lib/trip-balances.ts` (shared fetch + `computeTripFigures`) feeds dashboard and balances via `useTripBalances`; fake `count × 1.7` numbers removed
- **Multi-currency aggregation**: server pages fetch `profiles.default_currency` + `getExchangeRates()`, clients aggregate with `sumConverted()` — needs `EXCHANGE_RATES_APP_ID` env var (falls back to static rates)
- **Solo-group UX**: 1-member groups show total spent + invite CTA instead of "all settled" (banner + balance tab)
- **TripDetailClient i18n**: settle dialog, expense rows, banner, balance tab — all via `t()` keys
- **Error/loading pages**: `(protected)/error.tsx`; `loading.tsx` for profile, trips/new, trips/[id]/settings; loading bgs use CSS vars
- **PWA icons**: branded `icon-192.png`/`icon-512.png` in `public/`, wired in `manifest.ts`; favicon recolored to brand mint
- **CSV export**: `trips/[id]/export/route.ts` (csv/json)

## What's next (priority order)
1. **Apply pending Supabase migrations** (user must do manually — 00013–00016)
2. **Manual 2-user verification** — invite flow, expense split, settle, multi-currency dashboard aggregate
3. **Vercel deploy** — connect repo, set env vars (`SUPABASE_*`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SENTRY_DSN`, `RESEND_API_KEY`, `EXCHANGE_RATES_APP_ID`)
4. **Email notifications** — Resend wired for invites only; expense/settlement emails pending

## Rules
- `npm test` must pass before every commit (37 tests)
- `npm run typecheck && npm run lint` must be clean
- Always work on a feature branch, never commit directly to `main`
- No comments unless the WHY is non-obvious
- No backwards-compat shims or unused exports
- Never hardcode user-facing strings — always use `t('key')` from `useT()`
