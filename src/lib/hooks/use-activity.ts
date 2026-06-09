'use client';

import useSWR from 'swr';
import { createClient } from '@/lib/supabase/client';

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

async function fetchActivity(userId: string): Promise<ActivityItem[]> {
  const supabase = createClient();

  const { data: memberRows } = await supabase
    .from('trip_members')
    .select('trip_id')
    .eq('user_id', userId);

  const memberTripIds = (memberRows ?? []).map(r => r.trip_id);

  let tripsQuery = supabase
    .from('trips')
    .select(`id, name, currency, trip_members(*), expenses(id, name, amount, created_at, payer:profiles!paid_by(full_name))`)
    .order('created_at', { ascending: false });

  if (memberTripIds.length > 0) {
    tripsQuery = tripsQuery.or(`owner_id.eq.${userId},id.in.(${memberTripIds.join(',')})`);
  } else {
    tripsQuery = tripsQuery.eq('owner_id', userId);
  }

  const { data: trips, error } = await tripsQuery;

  if (error) throw error;

  const expenseActivities: ActivityItem[] = (trips ?? []).flatMap((trip) =>
    ((trip.expenses as { id: string; name: string; amount: number; created_at: string; payer?: { full_name?: string } | null }[]) ?? []).map((expense) => ({
      id: expense.id,
      type: 'expense_added' as const,
      tripId: trip.id,
      tripName: trip.name,
      expenseName: expense.name,
      amount: expense.amount,
      currency: trip.currency,
      payerName: expense.payer?.full_name ?? 'Unknown',
      createdAt: expense.created_at,
    }))
  );

  const tripIds = (trips ?? []).map((t) => t.id);
  let settlementActivities: ActivityItem[] = [];

  if (tripIds.length > 0) {
    const { data: settlements } = await supabase
      .from('settlements')
      .select(`id, amount, settled_at, trip_id, from_profile:profiles!from_user_id(full_name), to_profile:profiles!to_user_id(full_name)`)
      .in('trip_id', tripIds)
      .order('settled_at', { ascending: false })
      .limit(30);

    const tripMap = new Map((trips ?? []).map((t) => [t.id, { name: t.name, currency: t.currency }]));

    settlementActivities = (settlements ?? []).map((s) => ({
      id: s.id,
      type: 'settlement_recorded' as const,
      tripId: s.trip_id,
      tripName: tripMap.get(s.trip_id)?.name ?? '',
      fromName: (s.from_profile as { full_name?: string } | null)?.full_name ?? 'Unknown',
      toName: (s.to_profile as { full_name?: string } | null)?.full_name ?? 'Unknown',
      amount: s.amount,
      currency: tripMap.get(s.trip_id)?.currency ?? 'USD',
      createdAt: s.settled_at,
    }));
  }

  return [...expenseActivities, ...settlementActivities]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 20);
}

export function useActivity(userId: string | undefined) {
  return useSWR(userId ? ['activity', userId] : null, () => fetchActivity(userId!));
}
