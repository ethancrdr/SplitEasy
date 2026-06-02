import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, X, Clock, AlertCircle } from 'lucide-react';

interface PageProps {
  params: Promise<{ token: string }>;
}

type InviteStatus = 'loading' | 'not_found' | 'expired' | 'used' | 'already_member' | 'success';

interface InviteData {
  tripName: string;
  tripId: string;
}

export default async function InvitePage({ params }: PageProps) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  let status: InviteStatus = 'loading';
  let inviteData: InviteData | null = null;
  let errorMessage = '';

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <AlertCircle className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Sign in to accept invite</CardTitle>
            <CardDescription>
              You&apos;ve been invited to join a trip on SplitEasy
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-center text-muted-foreground">
              Sign in or create an account to accept this invitation.
            </p>
            <Button asChild className="w-full">
              <Link href={`/login?redirect=/invite/${token}`}>
                Sign in to join
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href={`/signup?redirect=/invite/${token}`}>
                Create account
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { data: invite, error: inviteError } = await supabase
    .from('invites')
    .select(`
      *,
      trip:trips(
        id,
        name,
        owner_id
      )
    `)
    .eq('token', token)
    .single();

  if (inviteError || !invite) {
    status = 'not_found';
    errorMessage = 'This invitation link is invalid or has been removed.';
  } else if (new Date(invite.expires_at) < new Date()) {
    status = 'expired';
    errorMessage = 'This invitation has expired. Please ask the trip owner for a new invitation.';
  } else if (invite.used_at) {
    status = 'used';
    errorMessage = 'This invitation has already been used.';
  } else {
    const { data: existingMember } = await supabase
      .from('trip_members')
      .select('id')
      .eq('trip_id', invite.trip_id)
      .eq('user_id', user.id)
      .single();

    if (existingMember) {
      status = 'already_member';
      inviteData = { tripName: invite.trip?.name || 'Trip', tripId: invite.trip_id };
    } else if (invite.trip?.owner_id === user.id) {
      status = 'already_member';
      inviteData = { tripName: invite.trip?.name || 'Trip', tripId: invite.trip_id };
    } else {
      status = 'success';
      inviteData = { tripName: invite.trip?.name || 'Trip', tripId: invite.trip_id };
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            {status === 'success' && <Check className="h-6 w-6 text-primary" />}
            {status === 'not_found' && <X className="h-6 w-6 text-destructive" />}
            {status === 'expired' && <Clock className="h-6 w-6 text-warning" />}
            {status === 'used' && <X className="h-6 w-6 text-destructive" />}
            {status === 'already_member' && <Check className="h-6 w-6 text-primary" />}
          </div>
          <CardTitle className="text-2xl">
            {status === 'success' && 'You\'re invited!'}
            {status === 'not_found' && 'Invite not found'}
            {status === 'expired' && 'Invite expired'}
            {status === 'used' && 'Invite already used'}
            {status === 'already_member' && 'You\'re already a member'}
          </CardTitle>
          <CardDescription>
            {status === 'success' && `You've been invited to join ${inviteData?.tripName}`}
            {status === 'not_found' && errorMessage}
            {status === 'expired' && errorMessage}
            {status === 'used' && errorMessage}
            {status === 'already_member' && `You're already a member of ${inviteData?.tripName}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === 'success' && (
            <>
              <p className="text-sm text-center text-muted-foreground">
                Click below to join this trip and start splitting expenses.
              </p>
              <JoinTripButton token={token} />
            </>
          )}
          {status === 'already_member' && (
            <>
              <p className="text-sm text-center text-muted-foreground">
                You can access this trip from your dashboard.
              </p>
              <Button asChild className="w-full">
                <Link href={`/trips/${inviteData?.tripId}`}>
                  Go to trip
                </Link>
              </Button>
            </>
          )}
          {(status === 'not_found' || status === 'expired' || status === 'used') && (
            <>
              <p className="text-sm text-center text-muted-foreground">
                {errorMessage}
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link href="/dashboard">
                  Go to dashboard
                </Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function JoinTripButton({ token }: { token: string }) {
  return (
    <form action={async () => {
      'use server';
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        redirect(`/login?redirect=/invite/${token}`);
      }

      const response = await fetch('/api/invites/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        const error = await response.json();
        if (error.error === 'Already a member') {
          redirect(`/trips/${error.tripId}`);
        }
        throw new Error(error.error || 'Failed to join trip');
      }

      const data = await response.json();
      redirect(`/trips/${data.tripId}`);
    }}>
      <Button type="submit" className="w-full">
        Join trip
      </Button>
    </form>
  );
}