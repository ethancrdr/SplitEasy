# FASE 3: Invite System - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement invite system so trip owners can share links to add members.

**Architecture:** Database migration creates invites table. API routes handle create/join. Client components wire up the UI. Post-auth hook handles automatic join.

**Tech Stack:** Next.js 14, Supabase, Server Actions, API Routes

---

## File Structure

```
supabase/migrations/
  └── 00009_invites.sql           # Create invites table

src/app/
  ├── api/invites/
  │   ├── create/route.ts         # POST - create invite
  │   └── join/route.ts           # POST - join via invite
  ├── invite/[token]/
  │   └── page.tsx                # Update for full flow
  ├── (auth)/login/page.tsx      # Handle redirect param
  ├── (auth)/signup/page.tsx      # Handle redirect param
  └── (protected)/trips/[id]/settings/
      └── TripSettingsClient.tsx  # Add invite UI

src/lib/
  └── hooks/
    └── useInviteRedirect.ts      # Post-auth auto-join hook
```

---

## Task 1: Database Migration - Create Invites Table

**Files:**
- Create: `supabase/migrations/00009_invites.sql`

- [ ] **Step 1: Create the invites table migration**

```sql
-- Enable UUID extension if not already enabled
create extension if not exists "pgcrypto";

-- Create invites table
create table invites (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references trips(id) on delete cascade not null,
  email text,
  token text unique not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz default now()
);

-- Indexes for fast lookups
create index idx_invites_token on invites(token);
create index idx_invites_trip_id on invites(trip_id);

-- RLS policies
alter table invites enable row level security;

-- Only trip owners can create invites
create policy "Owners can create invites"
  on invites for insert
  to authenticated
  using (
    exists (
      select 1 from trips
      where id = trip_id and owner_id = auth.uid()
    )
  );

-- Anyone can view invites for a trip they're member of
create policy "Members can view invites"
  on invites for select
  to authenticated
  using (
    exists (
      select 1 from trip_members
      where trip_id = invites.trip_id and user_id = auth.uid()
    )
  );

-- No direct updates or deletes by users
create policy "No user updates"
  on invites for update
  to authenticated
  using (false);

create policy "No user deletes"
  on invites for delete
  to authenticated
  using (false);
```

---

## Task 2: Create Invite API - Create Invite

**Files:**
- Create: `src/app/api/invites/create/route.ts`

- [ ] **Step 1: Create the create invite API route**

```typescript
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tripId } = await request.json();

    // Verify user is trip owner
    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('id, owner_id')
      .eq('id', tripId)
      .single();

    if (tripError || !trip) {
      return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
    }

    if (trip.owner_id !== user.id) {
      return NextResponse.json({ error: 'Only trip owner can create invites' }, { status: 403 });
    }

    // Generate token (32 chars)
    const token = nanoid(32);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

    const { data: invite, error: inviteError } = await supabase
      .from('invites')
      .insert({
        trip_id: tripId,
        token,
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (inviteError) {
      console.error('Error creating invite:', inviteError);
      return NextResponse.json({ error: 'Failed to create invite' }, { status: 500 });
    }

    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/invite/${token}`;

    return NextResponse.json({
      invite,
      inviteUrl,
    });

  } catch (error) {
    console.error('Create invite error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

---

## Task 3: Create Join Invite API

**Files:**
- Create: `src/app/api/invites/join/route.ts`

- [ ] **Step 1: Create the join via invite API route**

```typescript
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { token } = await request.json();

    // Find invite by token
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
      return NextResponse.json({ error: 'Invite not found' }, { status: 404 });
    }

    // Check if expired
    if (new Date(invite.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Invite has expired' }, { status: 400 });
    }

    // Check if already used
    if (invite.used_at) {
      return NextResponse.json({ error: 'Invite has already been used' }, { status: 400 });
    }

    // Check if user is already a member
    const { data: existingMember } = await supabase
      .from('trip_members')
      .select('id')
      .eq('trip_id', invite.trip_id)
      .eq('user_id', user.id)
      .single();

    if (existingMember) {
      return NextResponse.json({ 
        error: 'Already a member',
        tripId: invite.trip_id 
      }, { status: 400 });
    }

    // Add user to trip_members
    const { error: memberError } = await supabase
      .from('trip_members')
      .insert({
        trip_id: invite.trip_id,
        user_id: user.id,
        role: 'member',
      });

    if (memberError) {
      console.error('Error joining trip:', memberError);
      return NextResponse.json({ error: 'Failed to join trip' }, { status: 500 });
    }

    // Mark invite as used
    await supabase
      .from('invites')
      .update({ used_at: new Date().toISOString() })
      .eq('id', invite.id);

    return NextResponse.json({
      success: true,
      tripId: invite.trip_id,
      tripName: invite.trip?.name,
    });

  } catch (error) {
    console.error('Join invite error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

---

## Task 4: Update Invite Page

**Files:**
- Modify: `src/app/invite/[token]/page.tsx`

- [ ] **Step 1: Rewrite invite page with full functionality**

```typescript
import { createClient } from '@/lib/supabase/server';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Check, X, Clock, AlertCircle } from 'lucide-react';

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: PageProps) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  // Validate token
  const { data: invite, error: inviteError } = await supabase
    .from('invites')
    .select(`
      *,
      trip:trips(
        id,
        name,
        owner_id,
        trip_members(
          profile:profiles(full_name, avatar_url)
        )
      )
    `)
    .eq('token', token)
    .single();

  // Handle invalid/expired/used token
  let errorMessage = '';
  let errorType: 'not_found' | 'expired' | 'used' | null = null;

  if (inviteError || !invite) {
    errorType = 'not_found';
    errorMessage = 'Este enlace de invitación no existe.';
  } else if (new Date(invite.expires_at) < new Date()) {
    errorType = 'expired';
    errorMessage = 'Este enlace ha expirado. Pide uno nuevo al propietario del viaje.';
  } else if (invite.used_at) {
    errorType = 'used';
    errorMessage = 'Este enlace ya fue usado.';
  }

  // Check if user is already a member (only for logged in users)
  let alreadyMember = false;
  if (user && invite && !errorType) {
    const { data: member } = await supabase
      .from('trip_members')
      .select('id')
      .eq('trip_id', invite.trip_id)
      .eq('user_id', user.id)
      .single();
    alreadyMember = !!member;
  }

  async function handleJoin() {
    'use server';
    
    if (!user || !invite) return;
    
    const supabase = await createClient();
    
    // Add to trip_members
    const { error: memberError } = await supabase
      .from('trip_members')
      .insert({
        trip_id: invite.trip_id,
        user_id: user.id,
        role: 'member',
      });

    if (memberError) {
      return { error: 'Failed to join trip' };
    }

    // Mark invite as used
    await supabase
      .from('invites')
      .update({ used_at: new Date().toISOString() })
      .eq('id', invite.id);

    redirect(`/trips/${invite.trip_id}`);
  }

  if (errorType) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <X className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle className="text-2xl">Invitación inválida</CardTitle>
            <CardDescription>{errorMessage}</CardDescription>
          </CardHeader>
          <CardContent className="text-center text-sm text-muted-foreground">
            <p>Contacta al propietario del viaje para obtener un nuevo enlace.</p>
          </CardContent>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/dashboard">Ir al dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const owner = invite.trip?.trip_members?.find((m: { role: string }) => m.role === 'owner');

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Check className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">¡Te han invitado!</CardTitle>
          <CardDescription>
            Has sido invitado a unirte a <strong>{invite.trip?.name}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted rounded-lg p-4">
            <p className="text-sm font-medium">Propietario del viaje</p>
            <p className="text-sm text-muted-foreground">
              {owner?.profile?.full_name || 'Unknown'}
            </p>
          </div>

          {!user ? (
            <>
              <p className="text-sm text-center text-muted-foreground">
                Inicia sesión o crea una cuenta para unirte a este viaje.
              </p>
              <Button asChild className="w-full">
                <Link href={`/login?redirect=/invite/${token}`}>
                  Iniciar sesión
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href={`/signup?redirect=/invite/${token}`}>
                  Crear cuenta
                </Link>
              </Button>
            </>
          ) : alreadyMember ? (
            <div className="space-y-4">
              <p className="text-sm text-center text-muted-foreground">
                Ya eres miembro de este viaje.
              </p>
              <Button asChild className="w-full">
                <Link href={`/trips/${invite.trip_id}`}>
                  Ir al viaje
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-center text-muted-foreground">
                ¿Quieres unirte a este viaje y empezar a dividir gastos?
              </p>
              <form action={handleJoin}>
                <Button type="submit" className="w-full">
                  Unirse al viaje
                </Button>
              </form>
            </div>
          )}
        </CardContent>
        <CardContent className="text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>Expira en 7 días</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

---

## Task 5: Create Post-Auth Invite Hook

**Files:**
- Create: `src/lib/hooks/useInviteRedirect.ts`

- [ ] **Step 1: Create the invite redirect hook**

```typescript
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';

const INVITE_TOKEN_KEY = 'spliteasy_pending_invite_token';

export function useInviteRedirect() {
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const handleInviteAfterAuth = async () => {
      // Check for pending invite token
      const pendingToken = localStorage.getItem(INVITE_TOKEN_KEY);
      
      if (!pendingToken) return;

      // Clear immediately to prevent double-join
      localStorage.removeItem(INVITE_TOKEN_KEY);

      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Call join API
        const response = await fetch('/api/invites/join', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: pendingToken }),
        });

        const result = await response.json();

        if (result.success) {
          toast.success(`Te uniste a ${result.tripName || 'el viaje'}`);
          router.push(`/trips/${result.tripId}`);
        } else if (result.error === 'Already a member') {
          router.push(`/trips/${result.tripId}`);
        } else {
          toast.error(result.error || 'Error al unirse');
        }
      } catch (error) {
        console.error('Error joining via invite:', error);
        toast.error('Error al unirse al viaje');
      }
    };

    handleInviteAfterAuth();
  }, [router, supabase]);
}

export function storePendingInviteToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(INVITE_TOKEN_KEY, token);
  }
}

export function clearPendingInviteToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(INVITE_TOKEN_KEY);
  }
}

export function getPendingInviteToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(INVITE_TOKEN_KEY);
}
```

---

## Task 6: Update Login/Signup Pages for Redirect

**Files:**
- Modify: `src/app/(auth)/login/page.tsx`
- Modify: `src/app/(auth)/signup/page.tsx`

- [ ] **Step 1: Add redirect param handling to login page**

First read the login page to understand its structure, then modify:

Add after the auth handling section (around where user is checked):

```typescript
// Handle pending invite after login
import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { storePendingInviteToken } from '@/lib/hooks/useInviteRedirect';

// In the component:
const searchParams = useSearchParams();
const router = useRouter();
const redirect = searchParams.get('redirect');

useEffect(() => {
  // If redirecting to /invite/[token], store it for post-auth
  if (redirect?.startsWith('/invite/')) {
    const token = redirect.replace('/invite/', '');
    storePendingInviteToken(token);
  }
}, [redirect]);
```

- [ ] **Step 2: Add redirect param handling to signup page**

Similar modifications to signup page.

---

## Task 7: Add Invite UI to Trip Settings

**Files:**
- Modify: `src/app/(protected)/trips/[id]/settings/TripSettingsClient.tsx`

- [ ] **Step 1: Add invite section to trip settings**

Add import:
```typescript
import { toast } from 'sonner';
import { Copy, Link2, Check } from 'lucide-react';
```

Add state and function:
```typescript
const [inviteUrl, setInviteUrl] = React.useState<string | null>(null);

const handleCreateInvite = async () => {
  try {
    const response = await fetch('/api/invites/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tripId: trip.id }),
    });
    
    const result = await response.json();
    
    if (result.error) {
      toast.error(result.error);
      return;
    }
    
    setInviteUrl(result.inviteUrl);
    await navigator.clipboard.writeText(result.inviteUrl);
    toast.success('Link copied!');
  } catch (error) {
    toast.error('Error creating invite');
  }
};
```

Add UI section after the members list card:

```tsx
<Card>
  <CardHeader>
    <CardTitle>Invite Members</CardTitle>
    <CardDescription>Share this link to invite people to your trip</CardDescription>
  </CardHeader>
  <CardContent>
    <Button onClick={handleCreateInvite} variant="outline" className="gap-2">
      <Link2 className="h-4 w-4" />
      Generate invite link
    </Button>
    
    {inviteUrl && (
      <div className="mt-4 p-3 bg-muted rounded-lg flex items-center justify-between">
        <code className="text-sm truncate">{inviteUrl}</code>
        <Button size="sm" variant="ghost" onClick={() => navigator.clipboard.writeText(inviteUrl)}>
          <Copy className="h-4 w-4" />
        </Button>
      </div>
    )}
    
    <p className="text-xs text-muted-foreground mt-2">
      Links expire after 7 days and can only be used once.
    </p>
  </CardContent>
</Card>
```

---

## Verification

After implementing:
1. Go to trip settings → click "Generate invite link" → link copied to clipboard
2. Open invite link in incognito → shows trip name and "Create account" / "Sign in" buttons
3. Sign up/in → should redirect to trip page with toast "Te uniste a [trip]"
4. Copy same link again → should show "already used" error
5. Wait 7 days → should show "expired" error