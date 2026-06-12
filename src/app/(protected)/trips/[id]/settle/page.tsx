import { createClient } from '@/lib/supabase/server';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Check, ArrowRight } from 'lucide-react';
import { getInitials } from '@/lib/utils';
import { calculateNetBalances, calculateMinTransactions } from '@/lib/balance';
import { formatMoney } from '@/lib/currency';
import { SettleButton } from './SettleButton';
import type { Profile, Expense, TripMember } from '@/types';
import type { CurrencyCode } from '@/lib/constants';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function SettlePage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: trip, error: tripError } = await supabase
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

  if (tripError || !trip) notFound();

  const isMember = trip.trip_members?.some((m: { user_id: string }) => m.user_id === user.id);
  if (!isMember && trip.owner_id !== user.id) {
    redirect('/dashboard');
  }

  const { data: expenses } = await supabase
    .from('expenses')
    .select('*, splits:expense_splits(*)')
    .eq('trip_id', id);

  const { data: settlements } = await supabase
    .from('settlements')
    .select('*')
    .eq('trip_id', id)
    .order('settled_at', { ascending: false });

  const tripMembers = (trip.trip_members || []) as TripMember[];
  const profiles = new Map<string, Profile>();
  tripMembers.forEach((m) => {
    if (m.profile) profiles.set(m.user_id, m.profile);
  });
  const balances = calculateNetBalances(
    (expenses as Expense[]) || [],
    tripMembers.map((m) => m.user_id),
    profiles,
    (settlements ?? []).map(s => ({ from_user_id: s.from_user_id, to_user_id: s.to_user_id, amount: s.amount }))
  );
  const transactions = calculateMinTransactions(balances);

  const members = tripMembers;
  const currency = trip.currency as CurrencyCode;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-8 py-8">
        <div className="mb-8">
          <Button variant="ghost" asChild className="mb-4">
            <Link href={`/trips/${id}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to trip
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Settle up</h1>
          <p className="mt-2 text-muted-foreground">
            These are the simplest ways to settle all debts in this trip
          </p>
        </div>

        {transactions.length > 0 ? (
          <div className="space-y-4">
            {transactions.map((tx) => (
              <Card key={`${tx.from_user_id}-${tx.to_user_id}`}>
                <CardContent className="flex items-center gap-4 p-6">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={tx.from_profile?.avatar_url ?? undefined} />
                    <AvatarFallback>{getInitials(tx.from_profile?.full_name || 'U')}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">
                      {tx.from_user_id === user.id ? 'You' : tx.from_profile?.full_name || 'Unknown'}
                    </p>
                    <p className="text-sm text-muted-foreground">owes</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xl font-bold text-primary">
                      {formatMoney(tx.amount, currency)}
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 text-right">
                    <p className="font-medium">
                      {tx.to_user_id === user.id ? 'you' : tx.to_profile?.full_name || 'Unknown'}
                    </p>
                  </div>
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={tx.to_profile?.avatar_url ?? undefined} />
                    <AvatarFallback>{getInitials(tx.to_profile?.full_name || 'U')}</AvatarFallback>
                  </Avatar>
                  <SettleButton
                    tripId={id}
                    fromUserId={tx.from_user_id}
                    toUserId={tx.to_user_id}
                    amount={tx.amount}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center p-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/10">
                <Check className="h-6 w-6 text-success" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">All settled!</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Everyone in this trip is square. No payments needed.
              </p>
            </CardContent>
          </Card>
        )}

        {settlements && settlements.length > 0 && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-4">Settlement history</h2>
            <div className="space-y-3">
              {settlements.map((settlement) => {
                const fromMember = members.find((m: { user_id: string }) => m.user_id === settlement.from_user_id);
                const toMember = members.find((m: { user_id: string }) => m.user_id === settlement.to_user_id);
                
                return (
                  <div
                    key={settlement.id}
                    className="flex items-center gap-4 rounded-lg border p-4"
                  >
                    <span className="text-sm text-muted-foreground">
                      {new Date(settlement.settled_at).toLocaleDateString()}
                    </span>
                    <span className="text-sm">
                      {settlement.from_user_id === user.id ? 'You' : fromMember?.profile?.full_name || 'Unknown'}
                    </span>
                    <span className="text-sm text-muted-foreground">paid</span>
                    <span className="font-medium">
                      {formatMoney(settlement.amount, currency)}
                    </span>
                    <span className="text-sm text-muted-foreground">to</span>
                    <span className="text-sm">
                      {settlement.to_user_id === user.id ? 'you' : toMember?.profile?.full_name || 'Unknown'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
