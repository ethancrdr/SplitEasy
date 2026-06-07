# SplitEasy — Agent context

Read CLAUDE.md first — it has the full picture.

## Directory structure
```
src/
  app/
    (protected)/          # Auth-gated routes
      dashboard/          # DashboardClient.tsx
      trips/[id]/         # Trip detail, AddExpenseDialog, settle/
      trips/new/          # Create group form
      balances/           # BalancesClient.tsx
      activity/           # ActivityClient.tsx
      profile/            # ProfileClient.tsx
    api/                  # API routes (invites, etc.)
    page.tsx              # Landing page
    globals.css           # CSS vars for theming (--bg, --surface, --foreground, etc.)
  components/ui/
    primitives.tsx        # Bezel, Reveal, Stagger, Eyebrow
    wireframe.tsx         # Card, Avatar, BalanceTag, SegmentedControl, MintButton, EmptyState
    scroll-motion.tsx     # StackedCards, Parallax, CountUp (GSAP)
    magnetic-button.tsx   # MagneticButton
  lib/
    balance.ts            # All split math — use this, don't reimplement
    currency.ts           # formatMoney(), getExchangeRates()
    constants.ts          # CATEGORIES, GROUP_TYPES, CURRENCIES
    supabase/
      client.ts           # createClient() for client components
      server.ts           # createClient() for server components / route handlers
  types/index.ts          # Expense, Trip, ExpenseSplit, Member
  lib/i18n/
    I18nProvider.tsx      # useT() hook
    dictionaries/en.ts    # All EN strings
    dictionaries/es.ts    # All ES strings
supabase/migrations/      # SQL migrations (00001–00015)
```

## Hard rules for subagents
- Never rename `/trips` route, `trips` table, or `trip_id` FK — UI says "group" via i18n
- Never hardcode user-facing text — use `t('key')` from `useT()`
- Never hardcode hex colors in components — use CSS vars from globals.css
- Exception: landing `StackedCards` cards stay `bg-white` + `text-[#0A0A0A]` (intentional always-light)
- `npm test` (22 tests) must pass; `npm run typecheck` must be clean
- Commits go to branch `fix/correctness-a11y-prod`, never `main`

## Supabase patterns
- Client components: `const { createClient } = await import('@/lib/supabase/client')`
- Server components/actions: `import { createClient } from '@/lib/supabase/server'`
- Auth user: `const { data: { user } } = await supabase.auth.getUser()`
- Profile row: `profiles` table, columns: `id`, `full_name`, `avatar_url`, `default_currency`, `email_notifications`

## i18n pattern
```tsx
import { useT } from '@/lib/i18n/I18nProvider';
const t = useT();
// Usage:
<h1>{t('dashboard.title')}</h1>
```
Add new keys to BOTH `en.ts` and `es.ts` — they must stay in sync.
