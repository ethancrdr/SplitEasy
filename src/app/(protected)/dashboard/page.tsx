import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { getExchangeRates, toCurrencyCode } from '@/lib/currency';
import { DashboardClient } from './DashboardClient';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [{ data: profile }, rates] = await Promise.all([
    supabase.from('profiles').select('default_currency').eq('id', user.id).maybeSingle(),
    getExchangeRates(),
  ]);

  return (
    <DashboardClient
      user={user}
      defaultCurrency={toCurrencyCode(profile?.default_currency)}
      rates={rates}
    />
  );
}
