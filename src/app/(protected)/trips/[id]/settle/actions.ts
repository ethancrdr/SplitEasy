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

  revalidatePath(`/trips/${tripId}/settle`);
  revalidatePath(`/trips/${tripId}`);

  return { success: true };
}