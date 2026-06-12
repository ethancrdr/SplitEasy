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

export async function deleteExpense(
  expenseId: string,
  tripId: string
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { data: expense } = await supabase
    .from('expenses')
    .select('id, trip_id')
    .eq('id', expenseId)
    .single();

  if (!expense) return { error: 'Expense not found' };

  await supabase.from('expense_splits').delete().eq('expense_id', expenseId);

  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', expenseId);

  if (error) return { error: error.message };

  revalidatePath('/dashboard');
  revalidatePath('/activity');
  revalidatePath('/balances');
  revalidatePath(`/trips/${tripId}`);

  return {};
}
