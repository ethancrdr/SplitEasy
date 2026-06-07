# SplitEasy Finish-App Sprint — Design Spec

## Goal
Make the app feel complete for daily use: fix navigation cache so new data persists, enrich the activity feed, add a real notifications panel, and make settlement easy to reach from anywhere.

## Scope
Four independent work areas shipped in one sprint:
1. **Persistence fix** — groups/expenses disappear after navigation
2. **Activity feed** — add settlements to the feed
3. **Notifications** — bell panel, member_joined + settlement_received + expense_added events
4. **Settlement UX** — discoverability improvements

---

## Area 1 — Persistence Fix

### Root cause
`POST /api/trips/create` creates the trip but never calls `revalidatePath('/dashboard')`. Next.js serves the dashboard from its RSC payload cache. New group is invisible until hard refresh.

Same for expenses: `AddExpenseDialog` inserts directly via client-side Supabase then calls `router.refresh()`. That only refreshes the current page's RSC payload; `/activity` and `/balances` remain stale.

### Fix

**`src/app/api/trips/create/route.ts`**
After the successful insert, add before `return NextResponse.json({ trip })`:
```ts
import { revalidatePath } from 'next/cache';
// ...
revalidatePath('/dashboard');
```

**`src/app/(protected)/trips/[id]/expense-actions.ts`** (new server action file)
Move the expense insert + expense_splits insert logic out of `AddExpenseDialog` into a server action here. Server actions can call `revalidatePath`. Paths to revalidate:
```ts
revalidatePath('/dashboard');
revalidatePath('/activity');
revalidatePath('/balances');
revalidatePath(`/trips/${tripId}`);
```

**`src/app/(protected)/trips/[id]/AddExpenseDialog.tsx`**
Call the new server action instead of the direct Supabase inserts. Keep all UI state, validation, and optimistic toast in the component — only the DB writes move to the server action.

---

## Area 2 — Activity Feed

### Current state
`activity/page.tsx` fetches only `expenses` via a trips join. Event type hardcoded to `expense_added`.

### Changes

**`src/app/(protected)/activity/page.tsx`**
Add a second query for settlements after fetching trips:
```ts
const userTripIds = trips?.map(t => t.id) ?? [];

const { data: rawSettlements } = await supabase
  .from('settlements')
  .select(`
    id, amount, settled_at, trip_id,
    from_profile:profiles!from_user_id(full_name),
    to_profile:profiles!to_user_id(full_name),
    trip:trips!trip_id(name, currency)
  `)
  .in('trip_id', userTripIds)
  .order('settled_at', { ascending: false })
  .limit(30);
```

Merge both arrays into a unified `ActivityItem` type:
```ts
type ActivityItem =
  | { id: string; type: 'expense_added'; tripId: string; tripName: string;
      expenseName: string; amount: number; currency: string;
      payerName: string; createdAt: string }
  | { id: string; type: 'settlement_recorded'; tripId: string; tripName: string;
      fromName: string; toName: string; amount: number; currency: string;
      createdAt: string };
```

Sort merged array by `createdAt` desc, slice to 20.

**`src/app/(protected)/activity/ActivityClient.tsx`**
Add render branch for `settlement_recorded`:
- Icon: `CheckCircle` (Phosphor, mint color)
- Text: `"[fromName] le pagó [amount] a [toName]"` + trip name badge

---

## Area 3 — Notifications

### Migration
**`supabase/migrations/00016_notifications.sql`**
```sql
CREATE TABLE notifications (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type       TEXT NOT NULL CHECK (type IN ('member_joined','settlement_received','expense_added')),
  data       JSONB NOT NULL DEFAULT '{}',
  read_at    TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own" ON notifications FOR ALL USING (user_id = auth.uid());
CREATE INDEX idx_notifications_unread ON notifications(user_id, created_at DESC) WHERE read_at IS NULL;
```

### Notification triggers (server-side)

**`src/app/api/invites/join/route.ts`** — after successful `trip_members` insert:
Query all existing member `user_id`s in the trip, insert one `member_joined` notification per member (excluding the joiner themselves):
```ts
data: { joinerName, groupName, tripId }
```

**`src/app/(protected)/trips/[id]/settle/actions.ts`** `recordSettlement()` — after insert:
Insert one `settlement_received` notification for `toUserId`:
```ts
data: { fromName, amount, currency, groupName, tripId }
```

**`src/app/(protected)/trips/[id]/expense-actions.ts`** — after expense insert:
Query all trip members (excluding payer), insert one `expense_added` notification per member:
```ts
data: { payerName, expenseName, amount, currency, groupName, tripId }
```

### Bell UI component
**New file: `src/components/ui/notifications-panel.tsx`**

Client component. Props: none (fetches own data via client Supabase).

On mount: fetch `notifications` for current user, `order('created_at', desc)`, `limit(15)`.

Unread badge: `count(*) WHERE read_at IS NULL`. Show red dot + number if > 0.

On open: `UPDATE notifications SET read_at = NOW() WHERE user_id = me AND read_at IS NULL`.

Layout:
- Desktop: `Popover` (Radix) anchored to bell button, 360px wide, max-h-[400px] scrollable list
- Mobile: already in the header; same popover or a `Sheet` from bottom

Notification row render by type:

| type | icon | text |
|------|------|------|
| `member_joined` | `UserPlus` | "Laura se unió a Viaje CR" |
| `settlement_received` | `CheckCircle` | "Bob te pagó $40 en Viaje CR" |
| `expense_added` | `Receipt` | "Ana agregó Cena · $80 en Viaje CR" |

Each row links to `/trips/[tripId]`.

**`src/app/(protected)/layout.tsx`**
- Desktop sidebar: add `<NotificationsPanel />` inside the search bar row (between `MagnifyingGlass` button and `ThemeToggle`). Remove the hardcoded `pulse-soft` dot on the `/activity` nav item.
- Mobile header: replace the plain `<button>` bell with `<NotificationsPanel />`.

---

## Area 4 — Settlement UX

No new flows — the settle dialog already exists in the Balances tab of TripDetailClient and in `/trips/[id]/settle/`. Goal: expose it where users naturally look.

### Banner in Expenses tab
**`src/app/(protected)/trips/[id]/TripDetailClient.tsx`**

`balanceKind` and `balanceAmount` are already computed at the top of the component. In the "Expenses" tab panel, add a mint/coral banner above the expense list when `balanceKind !== 'settled'`:

```tsx
{balanceKind !== 'settled' && (
  <div className={`flex items-center justify-between px-4 py-2.5 rounded-[14px] mb-4 ${
    balanceKind === 'owe'
      ? 'bg-[var(--destructive)]/10 text-[var(--destructive)]'
      : 'bg-[var(--primary)]/10 text-[var(--primary-dk)]'
  }`}>
    <span className="text-[13px] font-semibold">
      {balanceKind === 'owe'
        ? `Debes ${symbol}${Math.abs(balanceAmount).toLocaleString()}`
        : `Te deben ${symbol}${Math.abs(balanceAmount).toLocaleString()}`}
    </span>
    <Link href={`/trips/${trip.id}/settle`}
      className="text-[12px] font-bold underline-offset-2 hover:underline">
      Saldar →
    </Link>
  </div>
)}
```

### Dashboard shortcut
**`src/app/(protected)/dashboard/DashboardClient.tsx`**

Each trip card already shows the user's balance. When balance is non-zero, append a small `"Saldar →"` link pointing to `/trips/[id]/settle`.

---

## Files Modified / Created

| File | Change |
|------|--------|
| `supabase/migrations/00016_notifications.sql` | new |
| `src/app/(protected)/trips/[id]/expense-actions.ts` | new — server action for create/edit expense |
| `src/components/ui/notifications-panel.tsx` | new — bell + popover/sheet |
| `src/app/api/trips/create/route.ts` | add `revalidatePath('/dashboard')` |
| `src/app/api/invites/join/route.ts` | insert `member_joined` notifications |
| `src/app/(protected)/trips/[id]/settle/actions.ts` | insert `settlement_received` notification |
| `src/app/(protected)/trips/[id]/expense-actions.ts` | insert `expense_added` notification |
| `src/app/(protected)/trips/[id]/AddExpenseDialog.tsx` | call server action instead of direct inserts |
| `src/app/(protected)/trips/[id]/TripDetailClient.tsx` | add settle banner in Expenses tab |
| `src/app/(protected)/dashboard/DashboardClient.tsx` | add "Saldar →" link on trip cards with balance |
| `src/app/(protected)/activity/page.tsx` | add settlements query + merge |
| `src/app/(protected)/activity/ActivityClient.tsx` | render `settlement_recorded` type |
| `src/app/(protected)/layout.tsx` | wire `NotificationsPanel` desktop + mobile |

---

## Verification

1. **Persistence**: Create group → navigate to `/dashboard` → new group visible without refresh. Add expense → navigate to `/activity` → expense appears.
2. **Activity feed**: Record a settlement → go to `/activity` → see "Bob le pagó $40 a Ana" row.
3. **Notifications**: User A joins group via invite → User B (owner) sees badge on bell → opens panel → sees "A se unió a Viaje CR" → badge clears. Same for settlement and new expense.
4. **Settlement banner**: Open group with expenses where you owe money → Expenses tab shows coral banner with "Debes $X · Saldar →".
5. `npm test` passes (22 tests). `npm run typecheck && npm run lint` clean.
