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
