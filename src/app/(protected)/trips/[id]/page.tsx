import { createClient } from '@/lib/supabase/server';
import { notFound, redirect } from 'next/navigation';
import { TripDetailClient } from './TripDetailClient';
import { calculateNetBalances } from '@/lib/balance';
import type { Trip, TripMember, Expense, Profile } from '@/types';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function TripDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: trip } = await supabase
    .from('trips')
    .select(`
      *,
      trip_members(
        *,
        profile:profiles(*)
      )
    `)
    .eq('id', id)
    .single();

  if (!trip) notFound();

  const isMember = trip.trip_members?.some((m: { user_id: string }) => m.user_id === user.id);
  if (!isMember && trip.owner_id !== user.id) {
    redirect('/dashboard');
  }

  const { data: expenses } = await supabase
    .from('expenses')
    .select(`
      *,
      payer:profiles!paid_by(*),
      splits:expense_splits(*)
    `)
    .eq('trip_id', id)
    .order('date', { ascending: false });

  const { data: settlements } = await supabase
    .from('settlements')
    .select('from_user_id, to_user_id, amount')
    .eq('trip_id', id);

  const members = trip.trip_members || [];
  const balances = calculateBalances((expenses as Expense[]) || [], members, settlements ?? []);
  const totalSpent = expenses?.reduce((sum: number, e: Expense) => sum + e.amount, 0) || 0;
  const userBalance = balances.find((b) => b.user_id === user.id);
  const balanceAmount = userBalance?.balance || 0;
  const balanceKind = balanceAmount > 0 ? 'owed' : balanceAmount < 0 ? 'owe' : 'settled';

  return (
    <TripDetailClient
      trip={trip as Trip & { trip_members: TripMember[] }}
      expenses={expenses as (Expense & { payer?: { full_name?: string }; splits?: { user_id: string; amount: number }[] })[] || []}
      members={members as TripMember[]}
      balances={balances}
      totalSpent={totalSpent}
      balanceAmount={balanceAmount}
      balanceKind={balanceKind}
      currentUserId={user.id}
    />
  );
}

function calculateBalances(
  expenses: Expense[],
  members: TripMember[],
  settlements: { from_user_id: string; to_user_id: string; amount: number }[]
): { user_id: string; balance: number }[] {
  const memberIds = members.map((m) => m.user_id);
  const profiles = new Map<string, Profile>();
  members.forEach((m) => {
    if (m.profile) profiles.set(m.user_id, m.profile);
  });
  return calculateNetBalances(expenses, memberIds, profiles, settlements).map((b) => ({
    user_id: b.user_id,
    balance: b.net,
  }));
}