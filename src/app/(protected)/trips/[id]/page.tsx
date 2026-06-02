import { createClient } from '@/lib/supabase/server';
import { notFound, redirect } from 'next/navigation';
import { TripDetailClient } from './TripDetailClient';
import type { Trip, TripMember, Expense } from '@/types';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function TripDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: trip } = await supabase
    .from('trips')
    .select(`
      *,
      trip_members(
        *,
        profile:profiles(*)
      )
    `)
    .eq('id', id)
    .single();

  if (!trip) notFound();

  const isMember = trip.trip_members?.some((m: { user_id: string }) => m.user_id === user.id);
  if (!isMember && trip.owner_id !== user.id) {
    redirect('/dashboard');
  }

  const { data: expenses } = await supabase
    .from('expenses')
    .select(`
      *,
      payer:profiles!paid_by(*),
      splits:expense_splits(*)
    `)
    .eq('trip_id', id)
    .order('date', { ascending: false });

  const members = trip.trip_members || [];
  const balances = calculateBalances(expenses || [], members, user.id);
  const totalSpent = expenses?.reduce((sum: number, e: Expense) => sum + e.amount, 0) || 0;
  const userBalance = balances.find((b) => b.user_id === user.id);
  const balanceAmount = userBalance?.balance || 0;
  const balanceKind = balanceAmount > 0 ? 'owed' : balanceAmount < 0 ? 'owe' : 'settled';

  return (
    <TripDetailClient
      trip={trip as Trip & { trip_members: TripMember[] }}
      expenses={expenses as (Expense & { payer?: { full_name?: string }; splits?: { user_id: string; amount: number }[] })[] || []}
      members={members as TripMember[]}
      balances={balances}
      totalSpent={totalSpent}
      balanceAmount={balanceAmount}
      balanceKind={balanceKind}
      currentUserId={user.id}
    />
  );
}

function calculateBalances(
  expenses: (Expense & { payer_id?: string })[],
  members: TripMember[],
  userId: string
): { user_id: string; balance: number }[] {
  const balances: Record<string, number> = {};
  members.forEach((m) => { balances[m.user_id] = 0; });
  expenses.forEach((expense) => {
    if (!expense.payer_id) return;
    const share = expense.amount / (members.length || 1);
    balances[expense.payer_id] = (balances[expense.payer_id] || 0) + expense.amount;
    members.forEach((m) => {
      balances[m.user_id] = (balances[m.user_id] || 0) - share;
    });
  });
  return Object.entries(balances).map(([user_id, balance]) => ({ user_id, balance }));
}