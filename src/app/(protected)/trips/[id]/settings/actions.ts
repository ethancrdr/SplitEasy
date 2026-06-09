'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function updateTrip(
  tripId: string,
  data: { name: string; description: string | null; currency: string }
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('trips')
    .update({
      name: data.name,
      description: data.description || null,
      currency: data.currency,
      updated_at: new Date().toISOString(),
    })
    .eq('id', tripId);

  if (error) return { error: error.message };

  revalidatePath('/dashboard');
  revalidatePath(`/trips/${tripId}`);
  revalidatePath('/balances');

  return {};
}

export async function deleteTrip(tripId: string): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('trips')
    .delete()
    .eq('id', tripId);

  if (error) return { error: error.message };

  revalidatePath('/dashboard');
  revalidatePath('/activity');
  revalidatePath('/balances');

  redirect('/dashboard');
}

export async function removeMember(
  memberId: string,
  tripId: string
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('trip_members')
    .delete()
    .eq('id', memberId);

  if (error) return { error: error.message };

  revalidatePath('/dashboard');
  revalidatePath(`/trips/${tripId}`);
  revalidatePath('/balances');

  return {};
}
