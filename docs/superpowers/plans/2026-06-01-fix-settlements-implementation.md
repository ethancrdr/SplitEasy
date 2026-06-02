# Fix Settlements - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the settlement flow so clicking "Settle" actually records the payment in the database.

**Architecture:** The settle page calculates transactions correctly but the "Settle" button doesn't record anything. Need to add a server action to insert into `settlements` table, then refresh the data.

**Tech Stack:** Next.js 14, Supabase, Server Actions

---

## Problem Analysis

Current behavior:
- `/settle` page shows simplified transactions (who owes whom)
- "Settle" button exists at line 109 but has no onClick handler
- No API call to record the settlement
- Users see "settle up" but nothing actually gets recorded

Required behavior:
1. User clicks "Settle" button
2. Server action inserts record into `settlements` table
3. Page refreshes to show updated balances
4. Transaction disappears from "to settle" list and appears in history

---

## Task 1: Create Settlement Server Action

**Files:**
- Create: `src/app/(protected)/trips/[id]/settle/actions.ts`

- [ ] **Step 1: Create the settle function**

```typescript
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

  revalidatePath(`/trips/${tripId}/settle`);
  revalidatePath(`/trips/${tripId}`);
  
  return { success: true };
}
```

---

## Task 2: Wire Up Settle Button

**Files:**
- Modify: `src/app/(protected)/trips/[id]/settle/page.tsx:109-112`

- [ ] **Step 1: Import the server action and add onClick handler**

Add import at top:
```typescript
import { recordSettlement } from './actions';
```

Modify the Button at lines 109-112:
```typescript
<form action={async () => {
  'use server';
  await recordSettlement(id, tx.from_user_id, tx.to_user_id, tx.amount);
}}>
  <Button type="submit" size="sm">
    <Check className="mr-1 h-4 w-4" />
    Settle
  </Button>
</form>
```

Actually, Server Actions in a server component require 'use server' at top of file and can't easily call from client event handlers. Let me use a different approach - create a client component for the settle button.

- [ ] **Step 2: Create a client component for settle button**

Create: `src/app/(protected)/trips/[id]/settle/SettleButton.tsx`

```typescript
'use client';

import { recordSettlement } from './actions';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SettleButtonProps {
  tripId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
}

export function SettleButton({ tripId, fromUserId, toUserId, amount }: SettleButtonProps) {
  const router = useRouter();

  const handleSettle = async () => {
    const result = await recordSettlement(tripId, fromUserId, toUserId, amount);
    if (result.success) {
      router.refresh();
    } else {
      alert('Error recording settlement: ' + result.error);
    }
  };

  return (
    <Button size="sm" onClick={handleSettle}>
      <Check className="mr-1 h-4 w-4" />
      Settle
    </Button>
  );
}
```

- [ ] **Step 3: Update settle page to use SettleButton**

Add import and replace the Button:

```typescript
import { SettleButton } from './SettleButton';

// Replace lines 109-112:
<SettleButton 
  tripId={id}
  fromUserId={tx.from_user_id}
  toUserId={tx.to_user_id}
  amount={tx.amount}
/>
```

---

## Verification

After implementing:
1. Go to a trip with unsettled balances
2. Visit `/trips/[id]/settle`
3. Click "Settle" on one transaction
4. Transaction should disappear from "to settle" list
5. Transaction should appear in "Settlement history"
6. Balances on trip detail page should update