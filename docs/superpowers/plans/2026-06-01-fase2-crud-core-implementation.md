# FASE 2: CRUD Core - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Edit/Delete functionality for expenses, Remove Member functionality, and Delete/Edit Trip functionality.

**Architecture:** Each feature follows a similar pattern: add UI (button/modal) in the client component, create server action for the database operation, wire up the UI to call the action with proper feedback and refresh.

**Tech Stack:** Next.js 14, Supabase, Server Actions, React useState

---

## File Structure

```
src/app/(protected)/trips/[id]/
├── TripDetailClient.tsx    # Modify: add edit/delete buttons on expense rows
├── AddExpenseDialog.tsx   # Create: reusable dialog for add/edit expense
├── settle/
│   └── actions.ts         # Create: server actions for settlements (fix)
├── settings/
│   └── page.tsx           # Modify: add delete trip, edit trip actually works
└── RemoveMemberDialog.tsx  # Create: confirmation dialog for removing members
```

---

## Task 1: Add Edit/Delete Buttons to ExpenseRow

**Files:**
- Modify: `src/app/(protected)/trips/[id]/TripDetailClient.tsx` (ExpenseRow function around line 301)

- [ ] **Step 1: Add state for edit/delete dialogs in TripDetailClient**

In the `TripDetailClient` component (around line 56-63), add state for managing which expense is being edited/deleted:

```typescript
const [editingExpense, setEditingExpense] = React.useState<typeof expenses[0] | null>(null);
const [deletingExpense, setDeletingExpense] = React.useState<typeof expenses[0] | null>(null);
```

- [ ] **Step 2: Add edit and delete buttons to ExpenseRow**

The `ExpenseRow` function (line 301) receives `onEdit` and `onDelete` callbacks. Update the component signature and add buttons:

```typescript
function ExpenseRow({
  expense,
  symbol,
  members,
  currentUserId,
  onEdit,
  onDelete,
}: {
  expense: Expense & { payer?: { full_name?: string }; splits?: { user_id: string; amount: number }[]; paid_by?: string };
  symbol: string;
  members: TripMember[];
  currentUserId: string;
  onEdit: (expense: typeof expenses[0]) => void;
  onDelete: (expense: typeof expenses[0]) => void;
}) {
  // ... existing code ...

  return (
    <div className="flex items-center gap-3.5 w-full px-5 py-3.5 hover:bg-[#F6F8F7] transition-all">
      {/* existing content */}
      
      {/* Add action buttons */}
      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => onEdit(expense)}
          className="p-2 rounded-[8px] hover:bg-[#EAEFED] transition-all"
        >
          <svg className="w-4 h-4 text-[#8A9994]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6l1 7m4 3l1-7 4-4" />
          </svg>
        </button>
        <button
          onClick={() => onDelete(expense)}
          className="p-2 rounded-[8px] hover:bg-[#EAEFED] transition-all"
        >
          <svg className="w-4 h-4 text-[#8A9994]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Update ExpenseRow usage in the map**

At line 147-149, update the ExpenseRow call to pass onEdit and onDelete:

```typescript
<ExpenseRow 
  expense={expense} 
  symbol={symbol} 
  members={members} 
  currentUserId={currentUserId}
  onEdit={setEditingExpense}
  onDelete={setDeletingExpense}
/>
```

---

## Task 2: Create AddExpenseDialog (reusable for Edit)

**Files:**
- Create: `src/app/(protected)/trips/[id]/AddExpenseDialog.tsx`

This will be a reusable component that handles both Add and Edit modes.

- [ ] **Step 1: Create the AddExpenseDialog component**

```typescript
'use client';

import * as React from 'react';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar } from '@/components/ui/wireframe';
import type { Trip, TripMember, Expense } from '@/types';

const currencySymbols: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', CRC: '₡', MXN: '$', COP: '$'
};

interface AddExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trip: Trip & { trip_members: TripMember[] };
  members: TripMember[];
  expense?: Expense | null;
  onSuccess: () => void;
}

export function AddExpenseDialog({
  open,
  onOpenChange,
  trip,
  members,
  expense,
  onSuccess,
}: AddExpenseDialogProps) {
  const isEdit = !!expense;
  
  const [amount, setAmount] = React.useState(expense?.amount.toString() || '');
  const [description, setDescription] = React.useState(expense?.name || '');
  const [category, setCategory] = React.useState(expense?.category || 'food');
  const [payerId, setPayerId] = React.useState(expense?.paid_by || members[0]?.user_id || '');
  const [activeParticipants, setActiveParticipants] = React.useState<Set<string>>(new Set(members.map(m => m.user_id)));
  const [splitMode, setSplitMode] = React.useState<'equal' | 'percentage' | 'exact' | 'shares'>('equal');
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (expense) {
      setAmount(expense.amount.toString());
      setDescription(expense.name);
      setCategory(expense.category);
      setPayerId(expense.paid_by);
    } else {
      setAmount('');
      setDescription('');
      setCategory('food');
      setPayerId(members[0]?.user_id || '');
      setActiveParticipants(new Set(members.map(m => m.user_id)));
    }
  }, [expense, members]);

  const symbol = currencySymbols[trip.currency] || '$';
  const amountNum = parseFloat(amount) || 0;
  const participantCount = activeParticipants.size;
  const perPerson = participantCount > 0 ? amountNum / participantCount : 0;

  const toggleParticipant = (userId: string) => {
    const newSet = new Set(activeParticipants);
    if (newSet.has(userId)) {
      newSet.delete(userId);
    } else {
      newSet.add(userId);
    }
    setActiveParticipants(newSet);
  };

  const handleSubmit = async () => {
    if (!amountNum || !description.trim()) {
      toast.error('Completa todos los campos');
      return;
    }
    if (!payerId) {
      toast.error('Selecciona quién pagó');
      return;
    }
    if (activeParticipants.size === 0) {
      toast.error('Selecciona al menos un participante');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (isEdit && expense) {
        // Update expense
        const { error: expenseError } = await supabase
          .from('expenses')
          .update({
            name: description,
            amount: amountNum,
            category,
            paid_by: payerId,
          })
          .eq('id', expense.id);

        if (expenseError) throw expenseError;

        // Delete old splits and create new ones
        await supabase.from('expense_splits').delete().eq('expense_id', expense.id);

        const splits = Array.from(activeParticipants).map(userId => ({
          expense_id: expense.id,
          user_id: userId,
          amount: perPerson,
          split_type: splitMode,
        }));

        await supabase.from('expense_splits').insert(splits);
        
        toast.success('Gasto actualizado');
      } else {
        // Create new expense (same as existing)
        const { data: newExpense, error: expenseError } = await supabase
          .from('expenses')
          .insert({
            trip_id: trip.id,
            paid_by: payerId,
            name: description,
            amount: amountNum,
            category,
            date: new Date().toISOString(),
          })
          .select()
          .single();

        if (expenseError) throw expenseError;

        const splits = Array.from(activeParticipants).map(userId => ({
          expense_id: newExpense.id,
          user_id: userId,
          amount: perPerson,
          split_type: splitMode,
        }));

        await supabase.from('expense_splits').insert(splits);
        
        toast.success('Gasto agregado');
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      toast.error('Error al guardar gasto');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-[20px]">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-display text-xl font-semibold text-[#1E2B28]">
            {isEdit ? 'Editar gasto' : 'Agregar gasto'}
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 py-5 space-y-5 max-h-[60vh] overflow-y-auto">
          <div className="space-y-2">
            <Label className="text-[13px] font-bold text-[#4B5B57]">Descripción</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Cena, taxi, regalos..."
              className="rounded-[14px] h-12"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-[13px] font-bold text-[#4B5B57]">Monto</Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9994]">{symbol}</span>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="pl-8 rounded-[14px] h-12 font-numeric"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[13px] font-bold text-[#4B5B57]">Categoría</Label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-12 rounded-[14px] border border-[#EAEFED] px-4"
            >
              <option value="food">Comida</option>
              <option value="transport">Transporte</option>
              <option value=" lodging">Alojamiento</option>
              <option value="activities">Actividades</option>
              <option value="shopping">Compras</option>
              <option value="other">Otro</option>
            </select>
          </div>

          <div className="space-y-3">
            <Label className="text-[13px] font-bold text-[#4B5B57]">¿Quién pagó?</Label>
            <div className="flex gap-3 flex-wrap">
              {members.map((m) => (
                <button
                  key={m.user_id}
                  onClick={() => setPayerId(m.user_id)}
                  className="flex flex-col items-center gap-1.5 p-1 rounded-full cursor-pointer"
                >
                  <div className={`p-[3px] rounded-full ${payerId === m.user_id ? 'bg-[#1FC9A0]' : 'bg-transparent'}`}>
                    <div className="p-[2px] rounded-full bg-white">
                      <Avatar name={m.profile?.full_name || '?'} size={46} />
                    </div>
                  </div>
                  <span className={`text-[12px] font-semibold ${payerId === m.user_id ? 'text-[#1E2B28]' : 'text-[#8A9994]'}`}>
                    {m.profile?.full_name?.split(' ')[0] || '?'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-[13px] font-bold text-[#4B5B57]">¿Cómo se divide?</Label>
            <div className="inline-flex bg-[#EAEFED] rounded-[14px] p-[4px] gap-[4px]">
              {(['equal', 'percentage', 'exact', 'shares'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setSplitMode(mode)}
                  className={`px-4 py-2 rounded-[11px] text-sm font-bold transition-all ${
                    splitMode === mode
                      ? 'bg-white shadow-[0_2px_6px_rgba(30,43,40,0.10)] text-[#1E2B28]'
                      : 'text-[#8A9994]'
                  }`}
                >
                  {mode === 'equal' && 'Igual'}
                  {mode === 'percentage' && '%'}
                  {mode === 'exact' && 'Montos'}
                  {mode === 'shares' && 'Partes'}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#F6F8F7] rounded-[16px] p-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAEFED]">
              <span className="text-[13px] font-bold text-[#4B5B57]">Entre {participantCount} {participantCount === 1 ? 'persona' : 'personas'}</span>
              {splitMode === 'equal' && participantCount > 0 && (
                <span className="text-[13px] font-bold text-[#12A382]">{symbol}{perPerson.toFixed(0)} c/u</span>
              )}
            </div>
            {members.map((m) => {
              const isActive = activeParticipants.has(m.user_id);
              return (
                <div key={m.user_id} className="flex items-center gap-3 py-3 border-b border-[#EAEFED] last:border-b-0">
                  <button
                    onClick={() => toggleParticipant(m.user_id)}
                    className="w-6 h-6 rounded-[8px] flex items-center justify-center cursor-pointer"
                  >
                    <div className={`w-6 h-6 rounded-[8px] border-2 flex items-center justify-center ${
                      isActive ? 'bg-[#1FC9A0] border-transparent' : 'border-[#EAEFED] bg-white'
                    }`}>
                      {isActive && (
                        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4.5 4.5L19 7" />
                        </svg>
                      )}
                    </div>
                  </button>
                  <Avatar name={m.profile?.full_name || '?'} size={34} />
                  <span className={`flex-1 text-[15px] font-bold ${isActive ? 'text-[#1E2B28]' : 'text-[#8A9994]'}`}>
                    {m.profile?.full_name || 'Unknown'}
                  </span>
                  <span className={`font-numeric text-[15px] font-semibold ${isActive ? 'text-[#1E2B28]' : 'text-[#8A9994]'}`}>
                    {isActive ? (splitMode === 'percentage' ? `${Math.round(100 / participantCount)}%` : splitMode === 'shares' ? '×1' : `${symbol}${perPerson.toFixed(0)}`) : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-[#EAEFED] gap-3">
          <button
            onClick={() => onOpenChange(false)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[14px] bg-[#E6F8F2] text-[#12A382] font-extrabold text-[14.5px] hover:brightness-95 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[15px] bg-[#1FC9A0] text-white font-bold text-[15px] shadow-[0_10px_24px_rgba(31,201,160,0.4)] hover:shadow-[0_14px_30px_rgba(31,201,160,0.48)] hover:-translate-y-0.5 transition-all duration-150 disabled:opacity-50"
          >
            {loading ? 'Guardando...' : isEdit ? 'Actualizar' : 'Guardar gasto'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

---

## Task 3: Create Delete Expense Confirmation

**Files:**
- Create: `src/app/(protected)/trips/[id]/DeleteExpenseDialog.tsx`

- [ ] **Step 1: Create delete confirmation dialog**

```typescript
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import type { Expense } from '@/types';

interface DeleteExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense: Expense | null;
  tripId: string;
}

export function DeleteExpenseDialog({
  open,
  onOpenChange,
  expense,
  tripId,
}: DeleteExpenseDialogProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const handleDelete = async () => {
    if (!expense) return;
    
    setLoading(true);
    try {
      const supabase = createClient();
      
      // Delete expense splits first
      await supabase.from('expense_splits').delete().eq('expense_id', expense.id);
      
      // Delete expense
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', expense.id);

      if (error) throw error;

      toast.success('Gasto eliminado');
      onOpenChange(false);
      router.refresh();
    } catch (error) {
      toast.error('Error al eliminar gasto');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!expense) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden rounded-[20px]">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-display text-xl font-semibold text-[#1E2B28]">
            Eliminar gasto
          </DialogTitle>
          <DialogDescription className="text-[#8A9994]">
            Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-4">
          <p className="text-[#1E2B28]">
            ¿Seguro que quieres eliminar <strong>"{expense.name}"</strong>?
          </p>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-[#EAEFED] gap-3">
          <button
            onClick={() => onOpenChange(false)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[14px] bg-[#E6F8F2] text-[#12A382] font-extrabold text-[14.5px] hover:brightness-95 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[15px] bg-[#FF7A6B] text-white font-bold text-[15px] shadow-[0_10px_24px_rgba(255,122,107,0.4)] hover:-translate-y-0.5 transition-all duration-150 disabled:opacity-50"
          >
            {loading ? 'Eliminando...' : 'Eliminar'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

---

## Task 4: Wire Up Edit/Delete in TripDetailClient

**Files:**
- Modify: `src/app/(protected)/trips/[id]/TripDetailClient.tsx`

- [ ] **Step 1: Add imports for new dialogs**

At the top of the file, add:

```typescript
import { AddExpenseDialog } from './AddExpenseDialog';
import { DeleteExpenseDialog } from './DeleteExpenseDialog';
```

- [ ] **Step 2: Replace the inline AddExpenseDialog with the new component**

Replace the entire `AddExpenseDialog` component (around line 425-649) with just the usage of the new reusable component:

```typescript
<AddExpenseDialog
  open={addExpenseOpen}
  onOpenChange={setAddExpenseOpen}
  trip={trip}
  members={members}
  onSuccess={() => {
    setAddExpenseOpen(false);
    router.refresh();
  }}
/>
```

But actually, the AddExpenseDialog needs to be able to edit too. Let's update the state and dialog:

- [ ] **Step 3: Update state variables to handle edit mode**

```typescript
const [addExpenseOpen, setAddExpenseOpen] = React.useState(searchParams.get('add-expense') === 'true');
// Remove the old AddExpenseDialog state since we're replacing it
```

Actually, keep `addExpenseOpen` but make it work for both add and edit:

```typescript
// Use addExpenseOpen for add, editingExpense for edit
const [editingExpense, setEditingExpense] = React.useState<typeof expenses[0] | null>(null);
```

- [ ] **Step 4: Add the dialogs at the bottom of the component**

Before the closing `</div>` of TripDetailClient (around line 272), add:

```typescript
<AddExpenseDialog
  open={addExpenseOpen}
  onOpenChange={setAddExpenseOpen}
  trip={trip}
  members={members}
  onSuccess={() => {
    setAddExpenseOpen(false);
    router.refresh();
  }}
/>

<AddExpenseDialog
  open={!!editingExpense}
  onOpenChange={(open) => !open && setEditingExpense(null)}
  trip={trip}
  members={members}
  expense={editingExpense}
  onSuccess={() => {
    setEditingExpense(null);
    router.refresh();
  }}
/>

<DeleteExpenseDialog
  open={!!deletingExpense}
  onOpenChange={(open) => !open && setDeletingExpense(null)}
  expense={deletingExpense}
  tripId={trip.id}
/>
```

---

## Task 5: Create Remove Member Dialog

**Files:**
- Create: `src/app/(protected)/trips/[id]/settings/RemoveMemberDialog.tsx`

- [ ] **Step 1: Create remove member dialog**

```typescript
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import type { TripMember } from '@/types';

interface RemoveMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: TripMember | null;
  tripId: string;
  isOwner: boolean;
}

export function RemoveMemberDialog({
  open,
  onOpenChange,
  member,
  tripId,
  isOwner,
}: RemoveMemberDialogProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const handleRemove = async () => {
    if (!member) return;
    
    setLoading(true);
    try {
      const supabase = createClient();
      
      const { error } = await supabase
        .from('trip_members')
        .delete()
        .eq('id', member.id);

      if (error) throw error;

      toast.success('Miembro eliminado');
      onOpenChange(false);
      router.refresh();
    } catch (error) {
      toast.error('Error al eliminar miembro');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!member) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden rounded-[20px]">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-display text-xl font-semibold text-[#1E2B28]">
            Eliminar miembro
          </DialogTitle>
          <DialogDescription className="text-[#8A9994]">
            {isOwner 
              ? "No puedes eliminarte a ti mismo del viaje."
              : "Esta acción no se puede deshacer."}
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-4">
          <p className="text-[#1E2B28]">
            {isOwner 
              ? `Eres el propietario de este viaje. No puedes eliminarte.`
              : `¿Seguro que quieres eliminar a ${member.profile?.full_name || 'este miembro'} del viaje?`}
          </p>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-[#EAEFED] gap-3">
          <button
            onClick={() => onOpenChange(false)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[14px] bg-[#E6F8F2] text-[#12A382] font-extrabold text-[14.5px] hover:brightness-95 transition-all"
          >
            Cancelar
          </button>
          {!isOwner && (
            <button
              onClick={handleRemove}
              disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[15px] bg-[#FF7A6B] text-white font-bold text-[15px] shadow-[0_10px_24px_rgba(255,122,107,0.4)] hover:-translate-y-0.5 transition-all duration-150 disabled:opacity-50"
            >
              {loading ? 'Eliminando...' : 'Eliminar'}
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

---

## Task 6: Update Trip Settings Page

**Files:**
- Modify: `src/app/(protected)/trips/[id]/settings/page.tsx`

- [ ] **Step 1: Add members list and delete trip functionality**

The page currently has the edit form but doesn't actually show members or have working delete. Let's add:

```typescript
// Add after the edit form card (after line 104)
<Card className="mb-6">
  <CardHeader>
    <CardTitle>Members</CardTitle>
    <CardDescription>Manage trip members</CardDescription>
  </CardHeader>
  <CardContent>
    <div className="space-y-3">
      {trip.trip_members?.map((member: { id: string; user_id: string; profile?: { full_name?: string }; role: string }) => (
        <div key={member.id} className="flex items-center justify-between py-2 border-b border-[#EAEFED] last:border-b-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#1FC9A0] flex items-center justify-center text-white text-sm font-semibold">
              {member.profile?.full_name?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <p className="font-medium">{member.profile?.full_name || 'Unknown'}</p>
              <p className="text-sm text-muted-foreground">{member.role}</p>
            </div>
          </div>
          {member.role !== 'owner' && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => {
                // TODO: Open remove member dialog
              }}
            >
              Remove
            </Button>
          )}
        </div>
      ))}
    </div>
  </CardContent>
</Card>
```

- [ ] **Step 2: Create delete trip server action**

Add at the bottom of the file (before the last `}`):

```typescript
async function deleteTrip(formData: FormData) {
  'use server';
  
  const supabase = await createClient();
  const tripId = formData.get('tripId') as string;

  // Delete all related data (cascading should handle this via FK)
  const { error } = await supabase
    .from('trips')
    .delete()
    .eq('id', tripId);

  if (!error) {
    redirect('/dashboard');
  }
}
```

- [ ] **Step 3: Update delete trip button with confirmation**

Replace the destructive button at line 112:

```typescript
<form action={deleteTrip}>
  <input type="hidden" name="tripId" value={id} />
  <Button 
    type="submit" 
    variant="destructive"
    onClick={(e) => {
      if (!confirm('Are you sure? This will delete all expenses and settlements.')) {
        e.preventDefault();
      }
    }}
  >
    Delete trip
  </Button>
</form>
```

---

## Task 7: Fix Settlements (Quick Win)

**Files:**
- Create: `src/app/(protected)/trips/[id]/settle/actions.ts`
- Modify: `src/app/(protected)/trips/[id]/settle/page.tsx`

- [ ] **Step 1: Create server action for recording settlements**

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

- [ ] **Step 2: Create SettleButton client component**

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

At line 109-112 in the settle page, replace:

```typescript
<Button size="sm">
  <Check className="mr-1 h-4 w-4" />
  Settle
</Button>
```

With:

```typescript
<SettleButton
  tripId={id}
  fromUserId={tx.from_user_id}
  toUserId={tx.to_user_id}
  amount={tx.amount}
/>
```

Add the import at the top:

```typescript
import { SettleButton } from './SettleButton';
```

---

## Verification

After implementing:
1. **Edit Expense**: Click edit icon on expense row → modal opens pre-populated → save updates expense
2. **Delete Expense**: Click delete icon → confirmation dialog → confirm deletes expense and recalculates
3. **Remove Member**: In settings, click remove on non-owner member → confirmation → member removed
4. **Delete Trip**: In settings, click delete → browser confirm → trip and all data deleted → redirect to dashboard
5. **Settle**: On settle page, click "Settle" → transaction recorded → appears in history → balances update