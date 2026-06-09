'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function createTrip(formData: {
  name: string;
  description?: string | null;
  currency: string;
  groupType: string;
}): Promise<{ trip?: { id: string; name: string }; error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const name = (formData.name || '').trim();
  if (!name) return { error: 'Trip name is required' };

  const allowedGroupTypes = ['trip', 'household', 'couple', 'event', 'project', 'other'];
  const groupType = allowedGroupTypes.includes(formData.groupType) ? formData.groupType : 'trip';

  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .maybeSingle();

  if (!existingProfile) {
    await supabase.from('profiles').insert({
      id: user.id,
      full_name: (user.user_metadata?.full_name as string | undefined) ?? '',
      avatar_url: (user.user_metadata?.avatar_url as string | undefined) ?? null,
    });
  }

  const { data: trip, error: tripError } = await supabase
    .from('trips')
    .insert({
      name,
      currency: formData.currency || 'USD',
      description: formData.description || null,
      group_type: groupType,
      owner_id: user.id,
    })
    .select()
    .single();

  if (tripError || !trip) {
    return { error: tripError?.message || 'Failed to create trip' };
  }

  const { error: memberError } = await supabase
    .from('trip_members')
    .insert({ trip_id: trip.id, user_id: user.id, role: 'owner' });

  if (memberError) {
    await supabase.from('trips').delete().eq('id', trip.id);
    return { error: 'Could not add you as a member. Trip creation rolled back.' };
  }

  revalidatePath('/dashboard');
  revalidatePath('/activity');
  revalidatePath('/balances');

  return { trip: { id: trip.id, name: trip.name } };
}
