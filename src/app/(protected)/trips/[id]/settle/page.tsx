import { createClient } from '@/lib/supabase/server';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Check, ArrowRight } from 'lucide-react';
import { formatCurrency, getInitials } from '@/lib/utils';
import { SettleButton } from './SettleButton';
import type { Transaction, Profile } from '@/types';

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
    .select('*')
    .eq('trip_id', id);

  const transactions = calculateMinTransactions(
    expenses || [],
    trip.trip_members || []
  );

  const { data: settlements } = await supabase
    .from('settlements')
    .select('*')
    .eq('trip_id', id)
    .order('settled_at', { ascending: false });

  const members = trip.trip_members || [];
  const currencySymbols: Record<string, string> = {
    USD: '$', EUR: '€', GBP: '£', CRC: '₡', MXN: '$', COP: '$'
  };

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
            {transactions.map((tx, i) => (
              <Card key={i}>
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
                      {currencySymbols[trip.currency]}{tx.amount.toFixed(2)}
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
                      {currencySymbols[trip.currency]}{settlement.amount.toFixed(2)}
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

function calculateMinTransactions(
  expenses: { paid_by: string; amount: number }[],
  members: { user_id: string; profile?: Profile }[]
): Transaction[] {
  const balances: Record<string, number> = {};
  members.forEach((m) => {
    balances[m.user_id] = 0;
  });

  expenses.forEach((expense) => {
    if (balances[expense.paid_by] !== undefined) {
      balances[expense.paid_by] += expense.amount;
    }
    const splitAmount = expense.amount / members.length;
    members.forEach((m) => {
      if (balances[m.user_id] !== undefined) {
        balances[m.user_id] -= splitAmount;
      }
    });
  });

  const creditors: { user_id: string; amount: number; profile?: Profile }[] = [];
  const debtors: { user_id: string; amount: number; profile?: Profile }[] = [];

  members.forEach((m) => {
    if (balances[m.user_id] > 0.01) {
      creditors.push({ user_id: m.user_id, amount: balances[m.user_id], profile: m.profile });
    } else if (balances[m.user_id] < -0.01) {
      debtors.push({ user_id: m.user_id, amount: -balances[m.user_id], profile: m.profile });
    }
  });

  const transactions: Transaction[] = [];

  while (creditors.length > 0 && debtors.length > 0) {
    const creditor = creditors[0];
    const debtor = debtors[0];

    const amount = Math.min(creditor.amount, debtor.amount);

    if (amount > 0.01) {
      transactions.push({
        from_user_id: debtor.user_id,
        to_user_id: creditor.user_id,
        amount: Math.round(amount * 100) / 100,
        from_profile: debtor.profile,
        to_profile: creditor.profile,
      });
    }

    creditor.amount -= amount;
    debtor.amount -= amount;

    if (creditor.amount < 0.01) creditors.shift();
    if (debtor.amount < 0.01) debtors.shift();
  }

  return transactions;
}
