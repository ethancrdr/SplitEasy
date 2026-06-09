'use server';

import { createClient } from '@/lib/supabase/server';

export async function updateProfile(
  userId: string,
  updates: {
    full_name?: string;
    default_currency?: string;
    email_notifications?: boolean;
  }
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId);

  if (error) return { error: error.message };
  return {};
}
