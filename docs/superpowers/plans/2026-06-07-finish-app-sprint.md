# Finish-App Sprint Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make SplitEasy feel complete for daily use — fix navigation cache so new data persists, add settlement events to the activity feed, build a real notifications panel, and make settle-up easy to reach from the expense list and dashboard.

**Architecture:** Four independent work areas executed in sequence. Area 1 (migration) must land first; Areas 2–5 can follow in any order. All DB writes go through server actions or API routes so `revalidatePath` can be called. Notifications use a new `notifications` table with permissive INSERT RLS so any authenticated server-side caller can create notifications for other users.

**Tech Stack:** Next.js 14 App Router, TypeScript strict, Supabase (PostgreSQL + RLS), Radix UI Popover, Phosphor Icons, Tailwind CSS

---

## File Map

| Status | Path | What changes |
|--------|------|--------------|
| **Create** | `supabase/migrations/00016_notifications.sql` | notifications table + RLS |
| **Create** | `src/app/(protected)/trips/[id]/expense-actions.ts` | server action: create/update expense + splits + notifications + revalidate |
| **Create** | `src/components/ui/notifications-panel.tsx` | bell button + popover/sheet with notification list |
| **Modify** | `src/app/api/trips/create/route.ts` | add `revalidatePath('/dashboard')` |
| **Modify** | `src/app/api/invites/join/route.ts` | insert `member_joined` notifications after member insert |
| **Modify** | `src/app/(protected)/trips/[id]/settle/actions.ts` | insert `settlement_received` notification after settlement insert |
| **Modify** | `src/app/(protected)/trips/[id]/AddExpenseDialog.tsx` | call `createExpense`/`updateExpense` server actions; keep receipt upload client-side |
| **Modify** | `src/app/(protected)/trips/[id]/TripDetailClient.tsx` | add settle banner above expense list |
| **Modify** | `src/app/(protected)/dashboard/DashboardClient.tsx` | add "Saldar →" link on the owes card |
| **Modify** | `src/app/(protected)/activity/page.tsx` | add settlements query + merge into unified feed |
| **Modify** | `src/app/(protected)/activity/ActivityClient.tsx` | render `settlement_recorded` rows |
| **Modify** | `src/app/(protected)/layout.tsx` | replace dummy bell with `<NotificationsPanel />` in desktop + mobile |

---

## Task 1 — Notifications Migration

**Files:**
- Create: `supabase/migrations/00016_notifications.sql`

- [ ] **Step 1: Write migration file**

```sql
-- supabase/migrations/00016_notifications.sql
CREATE TABLE notifications (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type       TEXT NOT NULL CHECK (type IN ('member_joined','settlement_received','expense_added')),
  data       JSONB NOT NULL DEFAULT '{}',
  read_at    TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users can only read their own notifications
CREATE POLICY "own_select" ON notifications FOR SELECT
  USING (user_id = auth.uid());

-- Any authenticated server caller can insert notifications for any user
CREATE POLICY "any_insert" ON notifications FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Users can only mark their own notifications as read
CREATE POLICY "own_update" ON notifications FOR UPDATE
  USING (user_id = auth.uid());

CREATE INDEX idx_notifications_unread
  ON notifications(user_id, created_at DESC)
  WHERE read_at IS NULL;
```

- [ ] **Step 2: Apply migration**

  Option A — local Supabase:
  ```bash
  cd "/Users/ethanmejiacordero/proyectos 2026/spliteasy"
  npx supabase db push
  ```

  Option B — Supabase Studio: paste the file contents into SQL Editor → Run.

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/00016_notifications.sql
git commit -m "feat: add notifications table with RLS"
```

---

## Task 2 — Persistence Fix

**Files:**
- Modify: `src/app/api/trips/create/route.ts`

- [ ] **Step 1: Add `revalidatePath` to trips create API**

  Open `src/app/api/trips/create/route.ts`. At the top add the import:
  ```ts
  import { revalidatePath } from 'next/cache';
  ```

  After `const { error: memberError } = ...` block succeeds (line ~94), just before `return NextResponse.json({ trip })`:
  ```ts
  revalidatePath('/dashboard');
  return NextResponse.json({ trip });
  ```

- [ ] **Step 2: Run tests**

  ```bash
  npm test
  ```
  Expected: 22 passed.

- [ ] **Step 3: Commit**

```bash
git add src/app/api/trips/create/route.ts
git commit -m "fix: revalidate dashboard cache after group creation"
```

---

## Task 3 — Expense Server Action

**Files:**
- Create: `src/app/(protected)/trips/[id]/expense-actions.ts`
- Modify: `src/app/(protected)/trips/[id]/AddExpenseDialog.tsx`

- [ ] **Step 1: Create `expense-actions.ts`**

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { calculateSplits } from '@/lib/balance';

export interface ExpensePayload {
  tripId: string;
  name: string;
  amount: number;
  category: string;
  paidBy: string;
  participantIds: string[];
  splitMode: 'equal' | 'percentage' | 'exact' | 'shares';
  customValues?: {
    percentages?: Record<string, number>;
    exactAmounts?: Record<string, number>;
    shares?: Record<string, number>;
  };
  receiptUrl?: string | null;
}

function buildSplits(
  expenseId: string,
  participantIds: string[],
  amount: number,
  splitMode: ExpensePayload['splitMode'],
  customValues: ExpensePayload['customValues']
) {
  const splitMap = calculateSplits(amount, participantIds, splitMode, customValues);
  return participantIds.map((userId) => ({
    expense_id: expenseId,
    user_id: userId,
    amount: splitMap.get(userId) ?? 0,
    split_type: splitMode,
  }));
}

async function notifyMembers(
  supabase: Awaited<ReturnType<typeof createClient>>,
  tripId: string,
  excludeUserId: string,
  type: 'expense_added',
  data: Record<string, unknown>
) {
  const { data: members } = await supabase
    .from('trip_members')
    .select('user_id')
    .eq('trip_id', tripId)
    .neq('user_id', excludeUserId);

  if (!members?.length) return;

  await supabase.from('notifications').insert(
    members.map((m) => ({ user_id: m.user_id, type, data }))
  );
}

export async function createExpense(payload: ExpensePayload): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .insert({
      trip_id: payload.tripId,
      paid_by: payload.paidBy,
      name: payload.name,
      amount: payload.amount,
      category: payload.category,
      date: new Date().toISOString(),
      receipt_url: payload.receiptUrl ?? null,
    })
    .select()
    .single();

  if (expenseError || !expense) {
    return { error: expenseError?.message ?? 'Failed to create expense' };
  }

  const { error: splitError } = await supabase
    .from('expense_splits')
    .insert(buildSplits(expense.id, payload.participantIds, payload.amount, payload.splitMode, payload.customValues));

  if (splitError) {
    return { error: splitError.message };
  }

  // Notify all trip members except the payer
  const { data: payerProfile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', payload.paidBy)
    .single();

  const { data: trip } = await supabase
    .from('trips')
    .select('name, currency')
    .eq('id', payload.tripId)
    .single();

  await notifyMembers(supabase, payload.tripId, payload.paidBy, 'expense_added', {
    payerName: payerProfile?.full_name ?? 'Someone',
    expenseName: payload.name,
    amount: payload.amount,
    currency: trip?.currency ?? 'USD',
    groupName: trip?.name ?? '',
    tripId: payload.tripId,
  });

  revalidatePath('/dashboard');
  revalidatePath('/activity');
  revalidatePath('/balances');
  revalidatePath(`/trips/${payload.tripId}`);

  return {};
}

export async function updateExpense(
  expenseId: string,
  payload: ExpensePayload
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { error: expenseError } = await supabase
    .from('expenses')
    .update({
      name: payload.name,
      amount: payload.amount,
      category: payload.category,
      paid_by: payload.paidBy,
      receipt_url: payload.receiptUrl ?? null,
    })
    .eq('id', expenseId);

  if (expenseError) return { error: expenseError.message };

  const { error: delError } = await supabase
    .from('expense_splits')
    .delete()
    .eq('expense_id', expenseId);

  if (delError) return { error: delError.message };

  const { error: splitError } = await supabase
    .from('expense_splits')
    .insert(buildSplits(expenseId, payload.participantIds, payload.amount, payload.splitMode, payload.customValues));

  if (splitError) return { error: splitError.message };

  revalidatePath('/dashboard');
  revalidatePath('/activity');
  revalidatePath('/balances');
  revalidatePath(`/trips/${payload.tripId}`);

  return {};
}
```

- [ ] **Step 2: Update `AddExpenseDialog.tsx` to call server actions**

  Add import at top of the file (after existing imports):
  ```ts
  import { createExpense, updateExpense, type ExpensePayload } from './expense-actions';
  ```

  Replace the `handleSubmit` function body starting at `setLoading(true)` — keep everything ABOVE the Supabase inserts (file upload, validation), replace only the DB writes:

  Find the block that starts with `const splitMap = calculateSplits(...)` (around line 250) and replace from there to the end of the try block:

  ```ts
  const payload: ExpensePayload = {
    tripId: trip.id,
    name: description,
    amount: amountNum,
    category,
    paidBy: payerId,
    participantIds,
    splitMode,
    customValues,
    receiptUrl: finalReceiptUrl,
  };

  const result = isEdit && expense
    ? await updateExpense(expense.id, payload)
    : await createExpense(payload);

  if (result.error) throw new Error(result.error);

  toast.success(isEdit ? 'Gasto actualizado' : 'Gasto agregado');
  onSuccess();
  ```

  Remove the now-unused `import { createClient } from '@/lib/supabase/client'` and `import { calculateSplits } from '@/lib/balance'` lines IF they are no longer referenced elsewhere in the file. (Check: `calculateSplits` is no longer needed; `createClient` is still needed for the storage upload.)

- [ ] **Step 3: Run typecheck**

  ```bash
  npm run typecheck
  ```
  Expected: no errors.

- [ ] **Step 4: Run tests**

  ```bash
  npm test
  ```
  Expected: 22 passed.

- [ ] **Step 5: Commit**

```bash
git add 'src/app/(protected)/trips/[id]/expense-actions.ts' \
        'src/app/(protected)/trips/[id]/AddExpenseDialog.tsx'
git commit -m "feat: move expense writes to server action with cache revalidation + notifications"
```

---

## Task 4 — Notifications on Invite Join

**Files:**
- Modify: `src/app/api/invites/join/route.ts`

- [ ] **Step 1: Insert `member_joined` notifications after successful join**

  In `src/app/api/invites/join/route.ts`, after the `trip_members` insert succeeds (after `if (memberError) { ... }`) and before the `invites` update, add:

  ```ts
  // Notify existing members that someone joined
  const { data: existingMembers } = await supabase
    .from('trip_members')
    .select('user_id')
    .eq('trip_id', invite.trip_id)
    .neq('user_id', user.id);

  if (existingMembers?.length) {
    const { data: joinerProfile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .maybeSingle();

    await supabase.from('notifications').insert(
      existingMembers.map((m) => ({
        user_id: m.user_id,
        type: 'member_joined',
        data: {
          joinerName: joinerProfile?.full_name ?? 'Someone',
          groupName: invite.trip?.name ?? '',
          tripId: invite.trip_id,
        },
      }))
    );
  }
  ```

- [ ] **Step 2: Run typecheck + tests**

  ```bash
  npm run typecheck && npm test
  ```
  Expected: clean + 22 passed.

- [ ] **Step 3: Commit**

```bash
git add src/app/api/invites/join/route.ts
git commit -m "feat: notify group members when someone joins via invite"
```

---

## Task 5 — Notification on Settlement

**Files:**
- Modify: `src/app/(protected)/trips/[id]/settle/actions.ts`

- [ ] **Step 1: Insert `settlement_received` notification after successful settlement**

  In `src/app/(protected)/trips/[id]/settle/actions.ts`, replace the current `recordSettlement` function with:

  ```ts
  'use server';

  import { createClient } from '@/lib/supabase/server';
  import { revalidatePath } from 'next/cache';

  export async function recordSettlement(
    tripId: string,
    fromUserId: string,
    toUserId: string,
    amount: number
  ): Promise<{ success: boolean; error?: string }> {
    const supabase = await createClient();

    const { error } = await supabase
      .from('settlements')
      .insert({
        trip_id: tripId,
        from_user_id: fromUserId,
        to_user_id: toUserId,
        amount,
        settled_at: new Date().toISOString(),
      });

    if (error) {
      console.error('Error recording settlement:', error);
      return { success: false, error: error.message };
    }

    // Notify the recipient
    const { data: trip } = await supabase
      .from('trips')
      .select('name, currency')
      .eq('id', tripId)
      .single();

    const { data: fromProfile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', fromUserId)
      .single();

    await supabase.from('notifications').insert({
      user_id: toUserId,
      type: 'settlement_received',
      data: {
        fromName: fromProfile?.full_name ?? 'Someone',
        amount,
        currency: trip?.currency ?? 'USD',
        groupName: trip?.name ?? '',
        tripId,
      },
    });

    revalidatePath(`/trips/${tripId}/settle`);
    revalidatePath(`/trips/${tripId}`);
    revalidatePath('/activity');
    revalidatePath('/balances');

    return { success: true };
  }
  ```

- [ ] **Step 2: Run typecheck + tests**

  ```bash
  npm run typecheck && npm test
  ```
  Expected: clean + 22 passed.

- [ ] **Step 3: Commit**

```bash
git add 'src/app/(protected)/trips/[id]/settle/actions.ts'
git commit -m "feat: notify settlement recipient + revalidate activity/balances"
```

---

## Task 6 — Activity Feed: Add Settlements

**Files:**
- Modify: `src/app/(protected)/activity/page.tsx`
- Modify: `src/app/(protected)/activity/ActivityClient.tsx`

- [ ] **Step 1: Update `activity/page.tsx` to fetch settlements**

  Replace the entire file content:

  ```ts
  import { createClient } from '@/lib/supabase/server';
  import { redirect } from 'next/navigation';
  import { ActivityClient } from './ActivityClient';
  import type { ActivityItem } from './ActivityClient';

  export default async function ActivityPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const { data: trips } = await supabase
      .from('trips')
      .select(`
        id, name, currency,
        trip_members(user_id),
        expenses(id, name, amount, created_at, payer:profiles!paid_by(full_name))
      `)
      .or(`owner_id.eq.${user.id},trip_members.user_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    const tripIds = trips?.map((t) => t.id as string) ?? [];

    const expenseActivities: ActivityItem[] = trips?.flatMap((trip) =>
      ((trip.expenses as { id: string; name: string; amount: number; created_at: string; payer?: { full_name?: string } | null }[]) ?? []).map((expense) => ({
        id: expense.id,
        type: 'expense_added' as const,
        tripId: trip.id as string,
        tripName: trip.name as string,
        expenseName: expense.name,
        amount: expense.amount,
        currency: trip.currency as string,
        payerName: (expense.payer as { full_name?: string } | null)?.full_name ?? 'Unknown',
        createdAt: expense.created_at,
      }))
    ) ?? [];

    let settlementActivities: ActivityItem[] = [];
    if (tripIds.length > 0) {
      const { data: settlements } = await supabase
        .from('settlements')
        .select(`
          id, amount, settled_at, trip_id,
          from_profile:profiles!from_user_id(full_name),
          to_profile:profiles!to_user_id(full_name)
        `)
        .in('trip_id', tripIds)
        .order('settled_at', { ascending: false })
        .limit(30);

      const tripMap = new Map((trips ?? []).map((t) => [t.id as string, { name: t.name as string, currency: t.currency as string }]));

      settlementActivities = (settlements ?? []).map((s) => ({
        id: s.id as string,
        type: 'settlement_recorded' as const,
        tripId: s.trip_id as string,
        tripName: tripMap.get(s.trip_id as string)?.name ?? '',
        fromName: (s.from_profile as { full_name?: string } | null)?.full_name ?? 'Unknown',
        toName: (s.to_profile as { full_name?: string } | null)?.full_name ?? 'Unknown',
        amount: s.amount as number,
        currency: tripMap.get(s.trip_id as string)?.currency ?? 'USD',
        createdAt: s.settled_at as string,
      }));
    }

    const activities = [...expenseActivities, ...settlementActivities]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20);

    return <ActivityClient activities={activities} />;
  }
  ```

- [ ] **Step 2: Update `ActivityClient.tsx` to accept and render both types**

  Replace the entire file content:

  ```tsx
  'use client';

  import * as React from 'react';
  import Link from 'next/link';
  import { CheckCircle } from '@phosphor-icons/react/dist/ssr';
  import { Card, Avatar } from '@/components/ui/wireframe';
  import { useT } from '@/lib/i18n/I18nProvider';

  export type ActivityItem =
    | {
        id: string;
        type: 'expense_added';
        tripId: string;
        tripName: string;
        expenseName: string;
        amount: number;
        currency: string;
        payerName: string;
        createdAt: string;
      }
    | {
        id: string;
        type: 'settlement_recorded';
        tripId: string;
        tripName: string;
        fromName: string;
        toName: string;
        amount: number;
        currency: string;
        createdAt: string;
      };

  interface ActivityClientProps {
    activities: ActivityItem[];
  }

  const currencySymbols: Record<string, string> = {
    USD: '$', EUR: '€', GBP: '£', CRC: '₡', MXN: '$', COP: '$',
  };

  function timeAgo(dateStr: string): string {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `hace ${diffMins} min`;
    if (diffHours < 24) return `hace ${diffHours}h`;
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `hace ${diffDays} días`;
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  }

  export function ActivityClient({ activities }: ActivityClientProps) {
    const t = useT();
    const sym = (currency: string) => currencySymbols[currency] || '$';

    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
          <div className="mb-7">
            <h1 className="font-display text-[32px] font-semibold tracking-[-0.4px] text-[var(--foreground)]">
              {t('activity.title')}
            </h1>
            <p className="text-sm font-semibold text-[var(--muted)] mt-1">
              {t('activity.subtitle')}
            </p>
          </div>

          {activities.length === 0 ? (
            <Card className="rounded-[20px] p-14 text-center">
              <div className="mx-auto w-16 h-16 rounded-[20px] bg-[var(--primary-soft)] flex items-center justify-center">
                <svg className="w-7 h-7 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 9a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 20a2 2 0 004 0" />
                </svg>
              </div>
              <h3 className="font-display text-[20px] font-semibold text-[var(--foreground)] mt-5">
                {t('activity.empty.title')}
              </h3>
              <p className="text-[14.5px] text-[var(--muted)] font-semibold mt-2 max-w-[360px] mx-auto leading-relaxed">
                {t('activity.empty.body')}
              </p>
              <Link
                href="/dashboard"
                className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-[14px] bg-[var(--primary)] text-white font-bold text-sm shadow-[0_8px_20px_rgba(31,201,160,0.38)] hover:-translate-y-0.5 transition-all duration-150"
              >
                {t('activity.empty.viewGroups')}
              </Link>
            </Card>
          ) : (
            <Card className="rounded-[20px] shadow-[0_2px_10px_rgba(30,43,40,0.05),0_1px_3px_rgba(30,43,40,0.04)] overflow-hidden">
              {activities.map((activity, i) => (
                <Link
                  key={activity.id}
                  href={`/trips/${activity.tripId}`}
                  className={`flex items-center gap-3.5 px-5 py-4 hover:bg-[var(--bg)] transition-all ${
                    i < activities.length - 1 ? 'border-b border-[var(--border-soft)]' : ''
                  }`}
                >
                  {activity.type === 'expense_added' ? (
                    <>
                      <Avatar name={activity.payerName} size={42} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-semibold text-[var(--foreground)]">
                          <b className="font-bold">{activity.payerName}</b>{' '}
                          {t('activity.added')}{' '}
                          <b className="font-bold">{activity.expenseName}</b>
                        </p>
                        <p className="text-[12.5px] font-bold text-[var(--muted)] mt-0.5">
                          {activity.tripName} · {timeAgo(activity.createdAt)}
                        </p>
                      </div>
                      <span className="font-numeric text-[15px] font-semibold text-[var(--foreground)]">
                        {sym(activity.currency)}{activity.amount.toLocaleString()}
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="w-[42px] h-[42px] rounded-full bg-[var(--primary)]/15 flex items-center justify-center flex-shrink-0">
                        <CheckCircle size={20} weight="fill" className="text-[var(--primary)]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-semibold text-[var(--foreground)]">
                          <b className="font-bold">{activity.fromName}</b>
                          <span className="text-[var(--muted)] font-normal"> le pagó </span>
                          <b className="font-bold">{sym(activity.currency)}{activity.amount.toLocaleString()}</b>
                          <span className="text-[var(--muted)] font-normal"> a </span>
                          <b className="font-bold">{activity.toName}</b>
                        </p>
                        <p className="text-[12.5px] font-bold text-[var(--muted)] mt-0.5">
                          {activity.tripName} · {timeAgo(activity.createdAt)}
                        </p>
                      </div>
                    </>
                  )}
                </Link>
              ))}
            </Card>
          )}
        </div>
      </div>
    );
  }
  ```

- [ ] **Step 3: Run typecheck + tests**

  ```bash
  npm run typecheck && npm test
  ```
  Expected: clean + 22 passed.

- [ ] **Step 4: Commit**

```bash
git add 'src/app/(protected)/activity/page.tsx' \
        'src/app/(protected)/activity/ActivityClient.tsx'
git commit -m "feat: add settlement events to activity feed"
```

---

## Task 7 — Notifications Panel Component

**Files:**
- Create: `src/components/ui/notifications-panel.tsx`

- [ ] **Step 1: Create the component**

```tsx
'use client';

import * as React from 'react';
import Link from 'next/link';
import * as Popover from '@radix-ui/react-popover';
import { Bell, CheckCircle, Receipt, UserPlus, X } from '@phosphor-icons/react/dist/ssr';
import { createClient } from '@/lib/supabase/client';

interface Notification {
  id: string;
  type: 'member_joined' | 'settlement_received' | 'expense_added';
  data: {
    joinerName?: string;
    fromName?: string;
    payerName?: string;
    expenseName?: string;
    groupName?: string;
    amount?: number;
    currency?: string;
    tripId?: string;
  };
  read_at: string | null;
  created_at: string;
}

const currencySymbols: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', CRC: '₡', MXN: '$', COP: '$',
};

function timeAgo(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diffMs / 60000);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (m < 1) return 'Ahora';
  if (m < 60) return `hace ${m}m`;
  if (h < 24) return `hace ${h}h`;
  if (d === 1) return 'Ayer';
  return `hace ${d}d`;
}

function NotifIcon({ type }: { type: Notification['type'] }) {
  if (type === 'settlement_received') return <CheckCircle size={16} weight="fill" className="text-[var(--primary)]" />;
  if (type === 'expense_added') return <Receipt size={16} weight="fill" className="text-[var(--foreground-soft)]" />;
  return <UserPlus size={16} weight="fill" className="text-[var(--foreground-soft)]" />;
}

function notifText(n: Notification): string {
  const sym = currencySymbols[n.data.currency ?? 'USD'] ?? '$';
  if (n.type === 'member_joined') return `${n.data.joinerName} se unió a ${n.data.groupName}`;
  if (n.type === 'settlement_received') return `${n.data.fromName} te pagó ${sym}${n.data.amount?.toLocaleString()} en ${n.data.groupName}`;
  return `${n.data.payerName} agregó ${n.data.expenseName} · ${sym}${n.data.amount?.toLocaleString()} en ${n.data.groupName}`;
}

export function NotificationsPanel() {
  const supabase = createClient();
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(15);
      setNotifications((data as Notification[]) ?? []);
    };
    load();
  }, [supabase]);

  const unread = notifications.filter((n) => !n.read_at).length;

  const handleOpen = async (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen || unread === 0) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .is('read_at', null);
    setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
  };

  return (
    <Popover.Root open={open} onOpenChange={handleOpen}>
      <Popover.Trigger asChild>
        <button
          className="relative w-9 h-9 rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[var(--surface)] transition-colors duration-300"
          aria-label="Notificaciones"
        >
          <Bell size={17} weight="regular" />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[14px] h-[14px] rounded-full bg-[var(--destructive)] text-white text-[9px] font-bold flex items-center justify-center px-0.5 leading-none">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-[340px] max-h-[400px] overflow-y-auto rounded-[20px] bg-[var(--surface)] border border-[var(--border)] shadow-[0_8px_30px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.08)] animate-in fade-in-0 zoom-in-95 duration-200"
        >
          <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[var(--border)]">
            <p className="text-[13.5px] font-semibold text-[var(--foreground)]">Notificaciones</p>
            <Popover.Close asChild>
              <button className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[var(--bg)] transition-colors" aria-label="Cerrar">
                <X size={13} weight="bold" />
              </button>
            </Popover.Close>
          </div>

          {notifications.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <Bell size={28} weight="regular" className="mx-auto text-[var(--muted-soft)] mb-3" />
              <p className="text-[13px] text-[var(--muted)] font-medium">Sin notificaciones</p>
            </div>
          ) : (
            notifications.map((n) => (
              <Link
                key={n.id}
                href={n.data.tripId ? `/trips/${n.data.tripId}` : '/dashboard'}
                onClick={() => setOpen(false)}
                className={`flex items-start gap-3 px-5 py-3.5 hover:bg-[var(--bg)] transition-colors border-b border-[var(--border-soft)] last:border-b-0 ${
                  !n.read_at ? 'bg-[var(--primary)]/[0.04]' : ''
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <NotifIcon type={n.type} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-[var(--foreground)] leading-snug">{notifText(n)}</p>
                  <p className="text-[11.5px] text-[var(--muted)] mt-0.5">{timeAgo(n.created_at)}</p>
                </div>
                {!n.read_at && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] flex-shrink-0 mt-2" />
                )}
              </Link>
            ))
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
```

- [ ] **Step 2: Run typecheck**

  ```bash
  npm run typecheck
  ```
  Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/notifications-panel.tsx
git commit -m "feat: NotificationsPanel component with unread badge"
```

---

## Task 8 — Wire Notifications Panel into Layout

**Files:**
- Modify: `src/app/(protected)/layout.tsx`

- [ ] **Step 1: Import NotificationsPanel**

  Add to imports at top of `src/app/(protected)/layout.tsx`:
  ```ts
  import { NotificationsPanel } from '@/components/ui/notifications-panel';
  ```

- [ ] **Step 2: Replace desktop bell area**

  In the desktop sidebar, find the search + ThemeToggle row (around line 133):
  ```tsx
  <div className="px-4 pt-3 pb-2 flex items-center gap-1.5">
    <button ...>...</button>  {/* search button */}
    <ThemeToggle />
  </div>
  ```

  Add `<NotificationsPanel />` between the search button and `<ThemeToggle />`:
  ```tsx
  <div className="px-4 pt-3 pb-2 flex items-center gap-1.5">
    <button
      onClick={() => {
        const event = new KeyboardEvent('keydown', { key: 'k', metaKey: true, ctrlKey: true });
        window.dispatchEvent(event);
      }}
      className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[12.5px] text-[var(--muted)] font-medium hover:bg-[var(--surface-2)] transition-colors duration-300"
    >
      <MagnifyingGlass size={14} weight="regular" />
      <span className="flex-1 text-left">{t('nav.search')}</span>
      <kbd className="px-1.5 h-5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[10.5px] font-bold text-[var(--muted)]">⌘K</kbd>
    </button>
    <NotificationsPanel />
    <ThemeToggle />
  </div>
  ```

- [ ] **Step 3: Replace mobile bell button**

  Find the mobile header bell button (around line 230):
  ```tsx
  <button
    className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[var(--surface)] transition-colors duration-300 relative"
    aria-label="Notifications"
  >
    <Bell size={18} weight="regular" />
    <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-[var(--destructive)] pulse-soft" />
  </button>
  ```

  Replace with:
  ```tsx
  <NotificationsPanel />
  ```

- [ ] **Step 4: Remove hardcoded dot on /activity nav item**

  Find in the desktop nav items map (around line 166):
  ```tsx
  {item.id === '/activity' && (
    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--destructive)] pulse-soft" />
  )}
  ```
  Delete those 3 lines. The notification dot is now on the bell.

- [ ] **Step 5: Remove unused `Bell` import if no longer referenced**

  Check if `Bell` is still used elsewhere in the file. If only used in the button we just replaced, remove it from the Phosphor import list.

- [ ] **Step 6: Run typecheck + tests**

  ```bash
  npm run typecheck && npm test
  ```
  Expected: clean + 22 passed.

- [ ] **Step 7: Commit**

```bash
git add src/app/(protected)/layout.tsx
git commit -m "feat: wire NotificationsPanel into desktop sidebar and mobile header"
```

---

## Task 9 — Settlement UX: Banner in Expenses Tab

**Files:**
- Modify: `src/app/(protected)/trips/[id]/TripDetailClient.tsx`

- [ ] **Step 1: Add settle banner above expense list**

  In `TripDetailClient.tsx`, find the `activeTab === 'exp'` branch (around line 177):
  ```tsx
  {activeTab === 'exp' && (
    expenses.length > 0 ? (
      <Bezel ...>
        {expenses.map(...)}
      </Bezel>
    ) : (
      <EmptyTrip ... />
    )
  )}
  ```

  Replace with:
  ```tsx
  {activeTab === 'exp' && (
    <>
      {balanceKind !== 'settled' && expenses.length > 0 && (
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
          <Link
            href={`/trips/${trip.id}/settle`}
            className="text-[12px] font-bold hover:underline underline-offset-2"
          >
            Saldar →
          </Link>
        </div>
      )}
      {expenses.length > 0 ? (
        <Bezel radius="lg" shellPadding={1.5} innerClassName="p-2 md:p-3 overflow-hidden">
          {expenses.map((expense, i) => (
            <div key={expense.id} className={i < expenses.length - 1 ? 'border-b border-[var(--border)]/60' : ''}>
              <ExpenseRow expense={expense} symbol={symbol} members={members} currentUserId={currentUserId} onEdit={setEditingExpense} onDelete={setDeletingExpense} />
            </div>
          ))}
        </Bezel>
      ) : (
        <EmptyTrip onAddExpense={() => setAddExpenseOpen(true)} tripId={trip.id} />
      )}
    </>
  )}
  ```

- [ ] **Step 2: Run typecheck + tests**

  ```bash
  npm run typecheck && npm test
  ```
  Expected: clean + 22 passed.

- [ ] **Step 3: Commit**

```bash
git add 'src/app/(protected)/trips/[id]/TripDetailClient.tsx'
git commit -m "feat: settle banner above expense list when balance is outstanding"
```

---

## Task 10 — Settlement UX: Dashboard Shortcut

**Files:**
- Modify: `src/app/(protected)/dashboard/DashboardClient.tsx`

- [ ] **Step 1: Add "Saldar →" link to the owes card**

  In `DashboardClient.tsx`, find the owes card bottom row (around line 161):
  ```tsx
  <div className="mt-auto pt-4 flex items-center justify-between border-t border-[var(--border)]/60">
    <span className="text-[12.5px] font-semibold text-[var(--muted)]">{t('trip.balances.settleUp')}</span>
    <Link
      href="/balances"
      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--foreground)] hover:text-[var(--primary)] transition-colors duration-300"
    >
      {t('dashboard.viewAll')}
      <CaretRight size={12} weight="bold" />
    </Link>
  </div>
  ```

  Replace the `<Link href="/balances" ...>` with a link that goes to `/balances` but has a more action-oriented label:
  ```tsx
  <div className="mt-auto pt-4 flex items-center justify-between border-t border-[var(--border)]/60">
    <span className="text-[12.5px] font-semibold text-[var(--muted)]">{t('trip.balances.settleUp')}</span>
    <Link
      href="/balances"
      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--primary)] text-white text-[12px] font-semibold shadow-[0_4px_10px_rgba(31,201,160,0.3)] hover:shadow-[0_6px_14px_rgba(31,201,160,0.4)] hover:-translate-y-0.5 transition-all duration-300"
      style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
    >
      Saldar →
    </Link>
  </div>
  ```

- [ ] **Step 2: Run typecheck + lint + tests**

  ```bash
  npm run typecheck && npm run lint && npm test
  ```
  Expected: clean + 22 passed.

- [ ] **Step 3: Commit**

```bash
git add 'src/app/(protected)/dashboard/DashboardClient.tsx'
git commit -m "feat: prominent settle CTA on dashboard owes card"
```

---

## Verification Checklist

- [ ] **Persistence**: Create a new group → navigate to `/dashboard` → new group visible without hard refresh
- [ ] **Expense persistence**: Add expense in a trip → navigate to `/activity` → expense appears in feed
- [ ] **Activity feed settlements**: Record a settlement → go to `/activity` → "Bob le pagó $40 a Ana" row visible
- [ ] **Notifications badge**: Have user B join user A's group → user A sees red badge on bell
- [ ] **Notifications panel**: Click bell on desktop → popover opens with member_joined notification → badge clears on open
- [ ] **Notifications on mobile**: Same as above but in mobile header
- [ ] **Settle banner**: Open trip with unpaid expenses (you owe someone) → Expenses tab shows coral/mint banner → click "Saldar →" → goes to settle page
- [ ] **Dashboard settle CTA**: Dashboard owes card shows mint "Saldar →" button → links to `/balances`
- [ ] All 22 tests pass: `npm test`
- [ ] `npm run typecheck && npm run lint` clean
