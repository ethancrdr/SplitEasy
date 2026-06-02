import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { DashboardClient } from './DashboardClient';
import type { TripWithMembers } from '@/types';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: trips } = await supabase
    .from('trips')
    .select(`
      *,
      trip_members(count),
      expenses(count)
    `)
    .or(`owner_id.eq.${user.id},trip_members.user_id.eq.${user.id}`)
    .eq('is_archived', false)
    .order('created_at', { ascending: false });

  const formattedTrips = trips?.map(trip => ({
    ...trip,
    member_count: (trip.trip_members as unknown as { count: number }[])?.[0]?.count || 0,
    expense_count: (trip.expenses as unknown as { count: number }[])?.[0]?.count || 0,
  })) || [];

  return <DashboardClient user={user} initialTrips={formattedTrips} />;
}