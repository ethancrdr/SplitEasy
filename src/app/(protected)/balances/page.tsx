import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { BalancesClient } from './BalancesClient';
import { calculateNetBalances } from '@/lib/balance';
import type { Trip, TripMember, Expense, Profile } from '@/types';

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
        payer:profiles!paid_by(*),
        splits:expense_splits(*)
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
  expenses: Expense[],
  members: TripMember[]
): { user_id: string; balance: number }[] {
  const memberIds = members.map((m) => m.user_id);
  const profiles = new Map<string, Profile>();
  members.forEach((m) => {
    if (m.profile) profiles.set(m.user_id, m.profile);
  });
  return calculateNetBalances(expenses, memberIds, profiles).map((b) => ({
    user_id: b.user_id,
    balance: b.net,
  }));
}