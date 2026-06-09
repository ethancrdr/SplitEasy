import { createClient } from '@/lib/supabase/client';
import { calculateNetBalances, type Settlement } from '@/lib/balance';
import type { Expense, Profile, TripMember, TripWithBalances } from '@/types';

export interface TripFigures {
  totalSpent: number;
  userSpent: number;
  userBalance: number;
  kind: 'owed' | 'owe' | 'settled';
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function computeTripFigures(
  expenses: Expense[],
  members: TripMember[],
  settlements: Settlement[],
  userId: string
): TripFigures {
  const memberIds = members.map((m) => m.user_id);
  const profiles = new Map<string, Profile>();
  members.forEach((m) => {
    if (m.profile) profiles.set(m.user_id, m.profile);
  });

  const balances = calculateNetBalances(expenses, memberIds, profiles, settlements);
  const userBalance = balances.find((b) => b.user_id === userId)?.net ?? 0;

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const userSpent = expenses.reduce((sum, e) => {
    if (e.splits && e.splits.length > 0) {
      return sum + e.splits.filter((s) => s.user_id === userId).reduce((a, s) => a + s.amount, 0);
    }
    // Legacy expenses without persisted splits: assume equal split.
    return memberIds.length > 0 && memberIds.includes(userId)
      ? sum + e.amount / memberIds.length
      : sum;
  }, 0);

  return {
    totalSpent: round2(totalSpent),
    userSpent: round2(userSpent),
    userBalance,
    kind: userBalance > 0 ? 'owed' : userBalance < 0 ? 'owe' : 'settled',
  };
}

export async function fetchTripBalances(userId: string): Promise<TripWithBalances[]> {
  const supabase = createClient();

  const { data: memberRows } = await supabase
    .from('trip_members')
    .select('trip_id')
    .eq('user_id', userId);

  const memberTripIds = (memberRows ?? []).map((r) => r.trip_id);

  let query = supabase
    .from('trips')
    .select(`*, trip_members(*, profile:profiles(*)), expenses(*, splits:expense_splits(*))`);

  if (memberTripIds.length > 0) {
    query = query.or(`owner_id.eq.${userId},id.in.(${memberTripIds.join(',')})`);
  } else {
    query = query.eq('owner_id', userId);
  }

  const { data: trips, error } = await query.order('created_at', { ascending: false });
  if (error) throw error;

  const tripIds = (trips ?? []).map((t) => t.id);
  const { data: settlements } = tripIds.length > 0
    ? await supabase
        .from('settlements')
        .select('trip_id, from_user_id, to_user_id, amount')
        .in('trip_id', tripIds)
    : { data: [] };

  const settlementsByTrip = new Map<string, Settlement[]>();
  (settlements ?? []).forEach((s) => {
    const list = settlementsByTrip.get(s.trip_id) ?? [];
    list.push({ from_user_id: s.from_user_id, to_user_id: s.to_user_id, amount: s.amount });
    settlementsByTrip.set(s.trip_id, list);
  });

  return (trips ?? []).map((trip) => {
    const members = (trip.trip_members ?? []) as TripMember[];
    const expenses = (trip.expenses ?? []) as Expense[];
    const figures = computeTripFigures(expenses, members, settlementsByTrip.get(trip.id) ?? [], userId);

    return {
      ...trip,
      members,
      member_count: members.length,
      expense_count: expenses.length,
      ...figures,
    };
  });
}
