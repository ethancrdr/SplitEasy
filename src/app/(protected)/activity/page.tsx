import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ActivityClient } from './ActivityClient';

export default async function ActivityPage() {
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
    .order('created_at', { ascending: false });

  const activities: { id: string; type: 'expense_added'; tripId: string; tripName: string; expenseName: string; amount: number; currency: string; payerName: string; createdAt: string }[] = trips?.flatMap(trip =>
    ((trip.expenses as { id: string; name: string; amount: number; created_at: string; payer?: { full_name?: string } | null }[]) || []).map(expense => ({
      id: expense.id,
      type: 'expense_added' as const,
      tripId: trip.id as string,
      tripName: trip.name as string,
      expenseName: expense.name as string,
      amount: expense.amount as number,
      currency: trip.currency as string,
      payerName: (expense.payer as { full_name?: string } | null)?.full_name || 'Unknown',
      createdAt: expense.created_at as string,
    }))
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 20) || [];

  return <ActivityClient activities={activities} />;
}