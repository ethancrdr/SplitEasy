import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { BalancesClient } from './BalancesClient';
import type { Trip, TripMember, Expense } from '@/types';

export default async function BalancesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: trips } = await supabase
    .from('trips')
    .select(`
      *,
      trip_members(
        *,
        profile:profiles(*)
      ),
      expenses(
        *,
        payer:profiles!paid_by(*)
      )
    `)
    .or(`owner_id.eq.${user.id},trip_members.user_id.eq.${user.id}`)
    .eq('is_archived', false);

  const tripsWithBalances = trips?.map(trip => {
    const members = trip.trip_members as (TripMember & { profile?: { full_name?: string } })[];
    const expenses = trip.expenses as (Expense & { paid_by?: string; payer?: { full_name?: string } })[];
    const balances = calculateBalances(expenses, members);
    const userBalance = balances.find(b => b.user_id === user.id);
    const totalOwed = balances.filter(b => b.balance > 0).reduce((sum, b) => sum + b.balance, 0);
    const totalOwes = balances.filter(b => b.balance < 0).reduce((sum, b) => sum + Math.abs(b.balance), 0);

    return {
      ...trip,
      members,
      expenses,
      balances,
      userBalance: userBalance?.balance || 0,
      totalOwed,
      totalOwes,
      kind: (userBalance?.balance || 0) > 0 ? 'owed' : (userBalance?.balance || 0) < 0 ? 'owe' : 'settled',
    };
  }) || [];

  const globalOwed = tripsWithBalances.reduce((sum, t) => sum + (t.userBalance > 0 ? t.userBalance : 0), 0);
  const globalOwes = tripsWithBalances.reduce((sum, t) => sum + (t.userBalance < 0 ? Math.abs(t.userBalance) : 0), 0);

  return (
    <BalancesClient
      trips={tripsWithBalances}
      globalOwed={globalOwed}
      globalOwes={globalOwes}
      currency={tripsWithBalances[0]?.currency || 'MXN'}
    />
  );
}

function calculateBalances(
  expenses: (Expense & { paid_by?: string })[],
  members: TripMember[]
): { user_id: string; balance: number }[] {
  const balances: Record<string, number> = {};
  members.forEach((m) => { balances[m.user_id] = 0; });
  expenses.forEach((expense) => {
    if (!expense.paid_by) return;
    const share = expense.amount / (members.length || 1);
    balances[expense.paid_by] = (balances[expense.paid_by] || 0) + expense.amount;
    members.forEach((m) => {
      balances[m.user_id] = (balances[m.user_id] || 0) - share;
    });
  });
  return Object.entries(balances).map(([user_id, balance]) => ({ user_id, balance }));
}