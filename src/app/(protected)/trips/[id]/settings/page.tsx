import { createClient } from '@/lib/supabase/server';
import { notFound, redirect } from 'next/navigation';
import { TripSettingsClient } from './TripSettingsClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function TripSettingsPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: trip, error } = await supabase
    .from('trips')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !trip) notFound();

  if (trip.owner_id !== user.id) {
    redirect(`/trips/${id}`);
  }

  const { data: members } = await supabase
    .from('trip_members')
    .select('*, profile:profiles(*)')
    .eq('trip_id', id);

  return (
    <TripSettingsClient
      trip={trip}
      members={members || []}
      currentUserId={user.id}
    />
  );
}