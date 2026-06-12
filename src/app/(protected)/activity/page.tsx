import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ActivityClient } from './ActivityClient';

export default async function ActivityPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  return <ActivityClient user={user} />;
}
