'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function recordSettlement(
  tripId: string,
  fromUserId: string,
  toUserId: string,
  amount: number
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('settlements')
    .insert({
      trip_id: tripId,
      from_user_id: fromUserId,
      to_user_id: toUserId,
      amount,
      settled_at: new Date().toISOString(),
    });

  if (error) {
    console.error('Error recording settlement:', error);
    return { success: false, error: error.message };
  }

  const { data: trip } = await supabase
    .from('trips')
    .select('name, currency')
    .eq('id', tripId)
    .single();

  const { data: fromProfile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', fromUserId)
    .single();

  await supabase.from('notifications').insert({
    user_id: toUserId,
    type: 'settlement_received',
    data: {
      fromName: fromProfile?.full_name ?? 'Someone',
      amount,
      currency: trip?.currency ?? 'USD',
      groupName: trip?.name ?? '',
      tripId,
    },
  });

  revalidatePath(`/trips/${tripId}/settle`);
  revalidatePath(`/trips/${tripId}`);
  revalidatePath('/dashboard');
  revalidatePath('/activity');
  revalidatePath('/balances');

  return { success: true };
}
