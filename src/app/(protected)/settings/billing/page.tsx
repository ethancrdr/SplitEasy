import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PRO_PLAN_PRICE } from '@/lib/constants';
import { Check } from 'lucide-react';

export default async function BillingPage() {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Fetch subscription
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .single();

  const plan = subscription?.plan || 'free';
  const isPro = plan === 'pro';

  return (
    <div className="p-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Billing</h1>

        {/* Current plan */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Current plan</CardTitle>
                <CardDescription className="mt-1">Your subscription status</CardDescription>
              </div>
              <Badge variant={isPro ? 'default' : 'secondary'}>
                {plan.charAt(0).toUpperCase() + plan.slice(1)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {isPro ? (
              <div>
                <p className="text-sm text-muted-foreground">
                  You&apos;re on the Pro plan with unlimited trips and members.
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm">
                    ${PRO_PLAN_PRICE}/month
                  </span>
                  <Button variant="outline" size="sm">
                    Manage subscription
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-sm text-muted-foreground mb-4">
                  Free plan includes up to 3 trips and 5 members per trip.
                </p>
                <Button size="sm">
                  Upgrade to Pro — ${PRO_PLAN_PRICE}/month
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Features comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Plan features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {/* Free */}
              <div className="rounded-lg border p-4">
                <h3 className="font-semibold mb-3">Free</h3>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-muted-foreground" />
                    3 trips maximum
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-muted-foreground" />
                    5 members per trip
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-muted-foreground" />
                    All split modes
                  </li>
                </ul>
              </div>

              {/* Pro */}
              <div className="rounded-lg border border-primary/50 bg-primary/5 p-4">
                <h3 className="font-semibold mb-3">Pro</h3>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    Unlimited trips
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    Unlimited members
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    Receipt uploads
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    Priority support
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
